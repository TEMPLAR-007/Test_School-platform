import mongoose, { Schema, Document, Model } from "mongoose";
import { LEVELS, LEVELS as validLevels } from "../constants/levels";

export interface QuestionDocument extends Document {
    competency: string; // one of 22 competencies
    level: typeof LEVELS[number];
    text: string;
    options: { id: string; text: string }[];
    correctOptionId: string;
    createdAt: Date;
    updatedAt: Date;
}

const optionSchema = new Schema({ id: { type: String, required: true }, text: { type: String, required: true } }, { _id: false });

const questionSchema = new Schema<QuestionDocument>(
    {
        competency: { type: String, required: true, index: true },
        level: { type: String, enum: validLevels, required: true, index: true },
        text: { type: String, required: true },
        options: { type: [optionSchema], validate: (v: unknown[]) => Array.isArray(v) && v.length >= 2 },
        correctOptionId: { type: String, required: true },
    },
    { timestamps: true }
);

questionSchema.index({ competency: 1, level: 1 });

export const Question: Model<QuestionDocument> = mongoose.model<QuestionDocument>("Question", questionSchema);