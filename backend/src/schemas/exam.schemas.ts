import { z } from "zod";

export const startExamSchema = z.object({ step: z.number().int().min(1).max(3) });

export const answerSchema = z.object({
    questionId: z.string(),
    selectedOptionId: z.string(),
});

export const submitExamSchema = z.object({
    attemptId: z.string(),
    answers: z.array(answerSchema),
});

export const saveAnswerSchema = z.object({
    attemptId: z.string(),
    questionId: z.string(),
    selectedOptionId: z.string(),
});

export const saveAnswersSchema = submitExamSchema;