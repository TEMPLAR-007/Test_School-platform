import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import mongoose from "mongoose";
import { ExamAttempt } from "../models/ExamAttempt";
import { Question } from "../models/Question";
import { User } from "../models/User";

export async function listAttempts(req: Request, res: Response) {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const pageSize = Math.max(1, Math.min(100, Number(req.query.pageSize ?? 10)));

    const match: any = {};
    if (req.query.step) match.step = Number(req.query.step);
    if (req.query.status) match.status = req.query.status;
    if (req.query.userEmail) {
        const u = await User.findOne({ email: String(req.query.userEmail).toLowerCase() });
        match.userId = u ? new mongoose.Types.ObjectId((u._id as mongoose.Types.ObjectId).toString()) : new mongoose.Types.ObjectId('000000000000000000000000');
    }

    const total = await ExamAttempt.countDocuments(match);
    const attempts = await ExamAttempt.aggregate([
        { $match: match },
        { $sort: { startedAt: -1 } },
        { $skip: (page - 1) * pageSize },
        { $limit: pageSize },
        {
            $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                as: "user",
            },
        },
        { $unwind: "$user" },
        {
            $project: {
                _id: 1,
                userEmail: "$user.email",
                userRole: "$user.role",
                step: 1,
                status: 1,
                totalQuestions: 1,
                correctCount: 1,
                scorePercent: 1,
                certifiedLevelAtThisStep: 1,
                canProceed: 1,
                startedAt: 1,
                endsAt: 1,
                submittedAt: 1,
                durationSeconds: { $divide: [{ $subtract: ["$submittedAt", "$startedAt"] }, 1000] },
            },
        },
    ]);

    return res.status(StatusCodes.OK).json({ page, pageSize, total, items: attempts });
}

export async function getAttemptDetail(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const attempt = await ExamAttempt.findById(id);
    if (!attempt) return res.status(StatusCodes.NOT_FOUND).json({ message: "Attempt not found" });

    const user = await User.findById(attempt.userId);
    const qIds = attempt.questions.map((q) => q.questionId);
    const questions = await Question.find({ _id: { $in: qIds } });
    const qMap = new Map(questions.map((q) => [q.id, q]));

    const items = attempt.questions.map((aq) => {
        const q = qMap.get(aq.questionId.toString());
        return {
            id: aq.questionId.toString(),
            text: q?.text ?? "",
            competency: q?.competency ?? "",
            level: q?.level ?? "A1",
            selectedOptionId: aq.selectedOptionId,
            isCorrect: aq.isCorrect,
        };
    });

    return res.status(StatusCodes.OK).json({
        attempt: {
            id: attempt.id,
            userEmail: user?.email ?? "",
            userRole: user?.role ?? "Student",
            step: attempt.step,
            status: attempt.status,
            totalQuestions: attempt.totalQuestions,
            correctCount: attempt.correctCount,
            scorePercent: attempt.scorePercent,
            certifiedLevelAtThisStep: attempt.certifiedLevelAtThisStep,
            canProceed: attempt.canProceed,
            startedAt: attempt.startedAt,
            endsAt: attempt.endsAt,
            submittedAt: attempt.submittedAt,
        },
        questions: items,
    });
}