import { Question } from "../models/Question";
import { STEP_TO_LEVELS, Step, calculateDefaultDurationSeconds } from "../constants/levels";
import { ExamAttempt } from "../models/ExamAttempt";
import mongoose from "mongoose";

export async function createExamAttemptForUser(userId: string, step: Step) {
    const levels = STEP_TO_LEVELS[step];
    // Pull 44 questions across the two levels for this step per spec
    const questions = await Question.aggregate([
        { $match: { level: { $in: levels } } },
        { $sample: { size: 44 } },
    ]);

    const endsAt = new Date(Date.now() + calculateDefaultDurationSeconds(questions.length) * 1000);

    const attempt = await ExamAttempt.create({
        userId: new mongoose.Types.ObjectId(userId),
        step,
        questions: questions.map((q: any) => ({ questionId: q._id })),
        totalQuestions: questions.length,
        endsAt,
    });
    return attempt;
}