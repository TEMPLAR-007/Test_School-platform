import { z } from "zod";
import { COMPETENCIES, LEVELS } from "../constants/levels";

// Question Management Schemas
export const createQuestionSchema = z.object({
    body: z.object({
        competency: z.string().refine(val => COMPETENCIES.includes(val), {
            message: "Invalid competency. Must be one of the 22 defined competencies."
        }),
        level: z.string().refine(val => LEVELS.includes(val as any), {
            message: "Invalid level. Must be one of: A1, A2, B1, B2, C1, C2."
        }),
        text: z.string()
            .min(10, "Question text must be at least 10 characters long")
            .max(1000, "Question text must not exceed 1000 characters"),
        options: z.array(
            z.object({
                id: z.string().min(1, "Option ID is required"),
                text: z.string().min(1, "Option text is required").max(200, "Option text must not exceed 200 characters")
            })
        ).min(2, "At least 2 options are required").max(6, "Maximum 6 options allowed"),
        correctOptionId: z.string().min(1, "Correct option ID is required")
    })
});

export const updateQuestionSchema = z.object({
    params: z.object({
        id: z.string().min(1, "Question ID is required")
    }),
    body: z.object({
        competency: z.string().refine(val => COMPETENCIES.includes(val), {
            message: "Invalid competency"
        }).optional(),
        level: z.string().refine(val => LEVELS.includes(val as any), {
            message: "Invalid level"
        }).optional(),
        text: z.string()
            .min(10, "Question text must be at least 10 characters long")
            .max(1000, "Question text must not exceed 1000 characters")
            .optional(),
        options: z.array(
            z.object({
                id: z.string().min(1, "Option ID is required"),
                text: z.string().min(1, "Option text is required").max(200, "Option text must not exceed 200 characters")
            })
        ).min(2, "At least 2 options are required").max(6, "Maximum 6 options allowed").optional(),
        correctOptionId: z.string().min(1, "Correct option ID is required").optional()
    })
});

export const getQuestionsSchema = z.object({
    query: z.object({
        page: z.string().regex(/^\d+$/, "Page must be a positive number").optional(),
        limit: z.string().regex(/^\d+$/, "Limit must be a positive number").optional(),
        competency: z.string().refine(val => COMPETENCIES.includes(val), {
            message: "Invalid competency"
        }).optional(),
        level: z.string().refine(val => LEVELS.includes(val as any), {
            message: "Invalid level"
        }).optional(),
        search: z.string().max(100, "Search term must not exceed 100 characters").optional()
    })
});

// User Management Schemas
export const getUsersSchema = z.object({
    query: z.object({
        page: z.string().regex(/^\d+$/, "Page must be a positive number").optional(),
        limit: z.string().regex(/^\d+$/, "Limit must be a positive number").optional(),
        role: z.enum(["Admin", "Student", "Supervisor"]).optional(),
        search: z.string().max(100, "Search term must not exceed 100 characters").optional()
    })
});

export const updateUserSchema = z.object({
    params: z.object({
        id: z.string().min(1, "User ID is required")
    }),
    body: z.object({
        role: z.enum(["Admin", "Student", "Supervisor"]).optional(),
        isEmailVerified: z.boolean().optional()
    })
});

// Bulk Operations Schemas
export const bulkCreateQuestionsSchema = z.object({
    body: z.object({
        questions: z.array(
            z.object({
                competency: z.string().refine(val => COMPETENCIES.includes(val)),
                level: z.string().refine(val => LEVELS.includes(val as any)),
                text: z.string().min(10).max(1000),
                options: z.array(
                    z.object({
                        id: z.string().min(1),
                        text: z.string().min(1).max(200)
                    })
                ).min(2).max(6),
                correctOptionId: z.string().min(1)
            })
        ).min(1, "At least one question is required").max(50, "Maximum 50 questions per bulk operation")
    })
});

export const bulkDeleteQuestionsSchema = z.object({
    body: z.object({
        questionIds: z.array(z.string().min(1, "Question ID is required"))
            .min(1, "At least one question ID is required")
            .max(100, "Maximum 100 questions per bulk delete operation")
    })
});