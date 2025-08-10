import mongoose, { Schema, Document, Model } from "mongoose";
import { Step, Level } from "../constants/levels";

export interface ExamAttemptDocument extends Document {
    userId: mongoose.Types.ObjectId;
    step: Step;
    status: "IN_PROGRESS" | "COMPLETED" | "AUTO_SUBMITTED" | "CANCELLED";
    questions: Array<{
        questionId: mongoose.Types.ObjectId;
        selectedOptionId?: string;
        isCorrect?: boolean;
    }>;
    totalQuestions: number;
    correctCount: number;
    scorePercent: number; // computed on submit
    certifiedLevelAtThisStep?: Level | null;
    canProceed: boolean;
    startedAt: Date;
    endsAt: Date;
    submittedAt?: Date;
}

const answerSchema = new Schema(
    {
        questionId: { type: Schema.Types.ObjectId, ref: "Question", required: true },
        selectedOptionId: { type: String },
        isCorrect: { type: Boolean },
    },
    { _id: false }
);

const examAttemptSchema = new Schema<ExamAttemptDocument>({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    step: { type: Number, enum: [1, 2, 3], required: true },
    status: { type: String, enum: ["IN_PROGRESS", "COMPLETED", "AUTO_SUBMITTED", "CANCELLED"], default: "IN_PROGRESS" },
    questions: { type: [answerSchema], default: [] },
    totalQuestions: { type: Number, required: true },
    correctCount: { type: Number, default: 0 },
    scorePercent: { type: Number, default: 0 },
    certifiedLevelAtThisStep: { type: String, enum: ["A1", "A2", "B1", "B2", "C1", "C2"], default: null },
    canProceed: { type: Boolean, default: false },
    startedAt: { type: Date, default: Date.now },
    endsAt: { type: Date, required: true },
    submittedAt: { type: Date },
});

examAttemptSchema.index({ userId: 1, step: 1, status: 1 });

export const ExamAttempt: Model<ExamAttemptDocument> = mongoose.model<ExamAttemptDocument>("ExamAttempt", examAttemptSchema);