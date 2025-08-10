import { Router } from "express";
import { validate } from "../middleware/validate";
import { registerSchema, loginSchema, sendOtpSchema, verifyOtpSchema, forgotPasswordSchema, resetPasswordSchema } from "../schemas/auth.schemas";
import { register, login, refresh, sendOtp, verifyOtp, forgotPassword, resetPassword } from "../controllers/auth.controller";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/refresh", refresh);
router.post("/otp/send", validate(sendOtpSchema), sendOtp);
router.post("/otp/verify", validate(verifyOtpSchema), verifyOtp);
router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", validate(resetPasswordSchema), resetPassword);

export default router;