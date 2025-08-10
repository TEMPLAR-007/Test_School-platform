import { Router } from "express";
import { requireAuth, requireRoles } from "../middleware/auth";
import { issueCertificate } from "../controllers/certificates.controller";

const router = Router();

router.use(requireAuth, requireRoles(["Student", "Supervisor", "Admin"]));
router.post("/issue", issueCertificate);

export default router;