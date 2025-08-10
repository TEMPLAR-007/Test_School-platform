import { z } from "zod";

export const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
    role: z.enum(["Admin", "Student", "Supervisor"]).optional(),
});

export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
});

export const sendOtpSchema = z.object({
    email: z.string().email(),
    purpose: z.enum(["EMAIL_VERIFY", "PASSWORD_RESET", "LOGIN_2FA"]),
});

export const verifyOtpSchema = z.object({
    email: z.string().email(),
    code: z.string().min(4).max(10),
    purpose: z.enum(["EMAIL_VERIFY", "PASSWORD_RESET", "LOGIN_2FA"]),
});

export const forgotPasswordSchema = z.object({ email: z.string().email() });

export const resetPasswordSchema = z.object({
    email: z.string().email(),
    code: z.string().min(4).max(10),
    newPassword: z.string().min(8),
});