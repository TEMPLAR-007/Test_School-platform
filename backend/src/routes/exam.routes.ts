import { Router } from "express";
import { requireAuth, requireRoles } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { startExamSchema, submitExamSchema, saveAnswerSchema, saveAnswersSchema } from "../schemas/exam.schemas";
import { startExam, getAttempt, submitExam, saveAnswer, saveAnswers } from "../controllers/exam.controller";

const router = Router();

router.use(requireAuth, requireRoles(["Student"]));

router.post("/start", startExam);
router.get("/attempt/:id", getAttempt);
router.post("/submit", submitExam);
router.post("/answer", saveAnswer);
router.post("/answers", saveAnswers);

export default router;