import { Router } from "express";
import { requireAuth, requireRoles } from "../middleware/auth";
import { listAttempts, getAttemptDetail } from "../controllers/attempts.controller";

const router = Router();

router.use(requireAuth, requireRoles(["Admin", "Supervisor"]));
router.get("/", listAttempts);
router.get("/:id", getAttemptDetail);

export default router;