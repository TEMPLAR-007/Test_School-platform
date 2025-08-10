import { Router } from "express";
import { requireAuth, requireRoles } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { 
    createQuestionSchema, 
    updateQuestionSchema, 
    getQuestionsSchema,
    getUsersSchema 
} from "../schemas/admin.schemas";
import {
    getQuestions,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    getQuestionStats,
    getUsers,
    getUserStats,
    getExamStats,
    getSettings,
    updateSettings,
    getUserAttempts
} from "../controllers/admin.controller";

const router = Router();

// Require admin authentication for all routes
router.use(requireAuth, requireRoles(["Admin"]));

// Question Management Routes
router.get("/questions", validate(getQuestionsSchema), getQuestions);
router.post("/questions", validate(createQuestionSchema), createQuestion);
router.put("/questions/:id", validate(updateQuestionSchema), updateQuestion);
router.delete("/questions/:id", deleteQuestion);
router.get("/questions/stats", getQuestionStats);

// User Management Routes
router.get("/users", getUsers);
router.get("/users/stats", getUserStats);

// Analytics Routes
router.get("/exam/stats", getExamStats);

// Settings Routes
router.get("/settings/:key", getSettings);
router.post("/settings/:key", updateSettings);

// User Attempts Routes
router.get("/attempts", getUserAttempts);

export default router;