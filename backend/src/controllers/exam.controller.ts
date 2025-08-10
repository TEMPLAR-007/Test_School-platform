import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { createExamAttemptForUser } from "../services/exam.service";
import { ExamAttempt } from "../models/ExamAttempt";
import { Question } from "../models/Question";
import mongoose from "mongoose";
import { determineCertificationForStep, Step } from "../constants/levels";

export async function startExam(req: Request, res: Response) {
    const { step } = req.body as { step: Step };
    const userId = req.user!.userId;


    // First, find the user's highest completed step
    const highestCompleted = await ExamAttempt.findOne({ 
        userId: new mongoose.Types.ObjectId(userId), 
        status: { $in: ["COMPLETED", "AUTO_SUBMITTED"] } 
    }).sort({ step: -1, submittedAt: -1 });
    
    // If user has completed a higher step than requested, show that instead
    if (highestCompleted && highestCompleted.step >= step) {

        return res.status(StatusCodes.OK).json({ attempt: highestCompleted });
    }

    // If there is an active attempt for the requested step, return it (resume)
    const active = await ExamAttempt.findOne({ userId: new mongoose.Types.ObjectId(userId), step, status: "IN_PROGRESS" });
    if (active) return res.status(StatusCodes.OK).json({ attempt: active });

    // If there is a completed attempt for this step, return it (show results)
    const completed = await ExamAttempt.findOne({ 
        userId: new mongoose.Types.ObjectId(userId), 
        step, 
        status: { $in: ["COMPLETED", "AUTO_SUBMITTED"] } 
    }).sort({ submittedAt: -1 });

    if (completed) return res.status(StatusCodes.OK).json({ attempt: completed });

    // Prevent retake on Step 1 failure (only when creating a new attempt)
    if (step === 1) {
        const prior = await ExamAttempt.findOne({ userId: new mongoose.Types.ObjectId(userId), step: 1, status: { $in: ["COMPLETED", "AUTO_SUBMITTED"] } });
        if (prior && prior.certifiedLevelAtThisStep === null) {
            return res.status(StatusCodes.FORBIDDEN).json({ message: "Step 1 failed previously. Retake not allowed." });
        }
    }

    const attempt = await createExamAttemptForUser(userId, step);
    return res.status(StatusCodes.CREATED).json({ attempt });
}

export async function getAttempt(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const attempt = await ExamAttempt.findById(id);
    if (!attempt || attempt.userId.toString() !== req.user!.userId) {
        return res.status(StatusCodes.NOT_FOUND).json({ message: "Attempt not found" });
    }
    const questionIds = attempt.questions.map((q) => q.questionId);
    const questions = await Question.find({ _id: { $in: questionIds } });
    const questionMap = new Map(questions.map((q) => [q.id, q]));

    const detailedQuestions = attempt.questions.map((aq) => {
        const q = questionMap.get(aq.questionId.toString());
        return q
            ? {
                id: q.id,
                text: q.text,
                options: q.options,
                competency: q.competency,
                level: q.level,
                selectedOptionId: aq.selectedOptionId,
                isCorrect: aq.isCorrect,
            }
            : { id: aq.questionId.toString(), text: "", options: [], competency: "", level: "A1", selectedOptionId: aq.selectedOptionId, isCorrect: aq.isCorrect };
    });

    return res.status(StatusCodes.OK).json({ attempt, questions: detailedQuestions });
}

export async function saveAnswer(req: Request, res: Response) {
    const { attemptId, questionId, selectedOptionId } = req.body as { attemptId: string; questionId: string; selectedOptionId: string };
    const attempt = await ExamAttempt.findOne({ _id: attemptId, userId: req.user!.userId, status: "IN_PROGRESS" });
    if (!attempt) return res.status(StatusCodes.NOT_FOUND).json({ message: "Attempt not found or not in progress" });
    const q = attempt.questions.find((aq) => aq.questionId.toString() === questionId);
    if (!q) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Question not in attempt" });
    q.selectedOptionId = selectedOptionId;
    await attempt.save();
    const answeredCount = attempt.questions.filter((aq) => Boolean(aq.selectedOptionId)).length;
    return res.status(StatusCodes.OK).json({ answeredCount });
}

export async function saveAnswers(req: Request, res: Response) {

    const { attemptId, answers } = req.body as { attemptId: string; answers: Array<{ questionId: string; selectedOptionId: string }> };
    const attempt = await ExamAttempt.findOne({ _id: attemptId, userId: req.user!.userId, status: "IN_PROGRESS" });
    if (!attempt) return res.status(StatusCodes.NOT_FOUND).json({ message: "Attempt not found or not in progress" });
    const map = new Map(answers.map((a) => [a.questionId, a.selectedOptionId]));
    for (const aq of attempt.questions) {
        const sel = map.get(aq.questionId.toString());
        if (sel) aq.selectedOptionId = sel;
    }
    await attempt.save();
    const answeredCount = attempt.questions.filter((aq) => Boolean(aq.selectedOptionId)).length;
    return res.status(StatusCodes.OK).json({ answeredCount });
}

export async function submitExam(req: Request, res: Response) {
    const { attemptId, answers } = req.body as { attemptId: string; answers: Array<{ questionId: string; selectedOptionId: string }> };
    const attempt = await ExamAttempt.findById(attemptId);
    if (!attempt || attempt.userId.toString() !== req.user!.userId) {
        return res.status(StatusCodes.NOT_FOUND).json({ message: "Attempt not found" });
    }
    if (attempt.status !== "IN_PROGRESS") {
        return res.status(StatusCodes.BAD_REQUEST).json({ message: "Attempt already submitted" });
    }
    const now = new Date();
    if (now > attempt.endsAt) {
        attempt.status = "AUTO_SUBMITTED";
    } else {
        attempt.status = "COMPLETED";
    }
    const answerMap = new Map(answers.map((a) => [a.questionId, a.selectedOptionId]));

    const questionIds = attempt.questions.map((q) => q.questionId);
    const questions = await Question.find({ _id: { $in: questionIds } });
    let correct = 0;
    for (const q of questions) {
        const selected = answerMap.get(q.id) ?? attempt.questions.find((aq) => aq.questionId.toString() === q.id)?.selectedOptionId;
        const isCorrect = selected === q.correctOptionId;
        const target = attempt.questions.find((aq) => aq.questionId.toString() === q.id);
        if (target) {
            target.selectedOptionId = selected;
            target.isCorrect = Boolean(isCorrect);
        }
        if (isCorrect) correct += 1;
    }
    attempt.correctCount = correct;
    attempt.scorePercent = attempt.totalQuestions ? (correct / attempt.totalQuestions) * 100 : 0;

    const outcome = determineCertificationForStep((attempt.step as unknown) as Step, attempt.scorePercent);
    attempt.certifiedLevelAtThisStep = outcome.certifiedLevel ?? null;
    attempt.canProceed = outcome.proceed;
    attempt.submittedAt = now;
    await attempt.save();
    return res.status(StatusCodes.OK).json({ attempt });
}