import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { User } from "../models/User";
import { OtpToken } from "../models/OtpToken";
import { hashPassword, verifyPassword } from "../utils/password";
import { sendMail } from "../utils/mailer";
import { env } from "../config/env";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";
import crypto from "crypto";

function generateOtpCode(): string {
    // 6-digit numeric code
    return String(Math.floor(100000 + Math.random() * 900000));
}

export async function register(req: Request, res: Response) {
    const { email, password, role } = req.body as { email: string; password: string; role?: "Admin" | "Student" | "Supervisor" };
    const existing = await User.findOne({ email });
    if (existing) return res.status(StatusCodes.CONFLICT).json({ message: "Email already in use" });

    const passwordHash = await hashPassword(password);
    const user = await User.create({ email, passwordHash, role: role ?? "Student" });

    // send verification OTP
    const code = generateOtpCode();
    const expiresAt = new Date(Date.now() + env.OTP_TTL_MIN * 60 * 1000);
    await OtpToken.create({ userId: user._id, code, expiresAt, purpose: "EMAIL_VERIFY", otpVersion: user.otpVersion });
    await sendMail({ to: user.email, subject: "Verify your email", html: `<p>Your OTP is <b>${code}</b></p>` });

    return res.status(StatusCodes.CREATED).json({ message: "Registered. Please verify OTP sent to email." });
}

export async function login(req: Request, res: Response) {
    const { email, password } = req.body as { email: string; password: string };
    const user = await User.findOne({ email });
    if (!user) return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid credentials" });
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid credentials" });

    // Check if email is verified
    if (!user.isEmailVerified) {
        return res.status(StatusCodes.FORBIDDEN).json({ 
            message: "Please verify your email before logging in. Check your inbox for the verification code.",
            requiresVerification: true 
        });
    }

    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    const refreshToken = signRefreshToken({ userId: user.id, role: user.role, tokenVersion: user.otpVersion });
    return res.status(StatusCodes.OK).json({ accessToken, refreshToken, user: { id: user.id, email: user.email, role: user.role, isEmailVerified: user.isEmailVerified } });
}

export async function refresh(req: Request, res: Response) {
    const { token } = req.body as { token: string };
    try {
        const payload = verifyRefreshToken(token);
        const user = await User.findById(payload.userId);
        if (!user) return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid token" });
        if ((payload.tokenVersion ?? 0) !== user.otpVersion) {
            return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Token revoked" });
        }
        const accessToken = signAccessToken({ userId: user.id, role: user.role });
        const refreshToken = signRefreshToken({ userId: user.id, role: user.role, tokenVersion: user.otpVersion });
        return res.status(StatusCodes.OK).json({ accessToken, refreshToken });
    } catch {
        return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid token" });
    }
}

export async function sendOtp(req: Request, res: Response) {
    const { email, purpose } = req.body as { email: string; purpose: "EMAIL_VERIFY" | "PASSWORD_RESET" | "LOGIN_2FA" };
    const user = await User.findOne({ email });
    if (!user) return res.status(StatusCodes.NOT_FOUND).json({ message: "User not found" });
    const code = generateOtpCode();
    const expiresAt = new Date(Date.now() + env.OTP_TTL_MIN * 60 * 1000);
    await OtpToken.create({ userId: user._id, code, expiresAt, purpose, otpVersion: user.otpVersion });
    await sendMail({ to: user.email, subject: `OTP for ${purpose}`, html: `<p>Your OTP is <b>${code}</b></p>` });
    return res.status(StatusCodes.OK).json({ message: "OTP sent" });
}

export async function verifyOtp(req: Request, res: Response) {
    const { email, code, purpose } = req.body as { email: string; code: string; purpose: "EMAIL_VERIFY" | "PASSWORD_RESET" | "LOGIN_2FA" };
    const user = await User.findOne({ email });
    if (!user) return res.status(StatusCodes.NOT_FOUND).json({ message: "User not found" });
    const token = await OtpToken.findOne({ userId: user._id, purpose }).sort({ createdAt: -1 });
    if (!token || token.code !== code || token.expiresAt < new Date() || token.otpVersion !== user.otpVersion) {
        return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid or expired OTP" });
    }

    if (purpose === "EMAIL_VERIFY") {
        user.isEmailVerified = true;
        user.otpVersion += 1; // revoke all prior tokens
        await user.save();
    }
    await OtpToken.deleteMany({ userId: user._id, purpose });
    return res.status(StatusCodes.OK).json({ message: "OTP verified" });
}

export async function forgotPassword(req: Request, res: Response) {
    const { email } = req.body as { email: string };
    const user = await User.findOne({ email });
    if (!user) return res.status(StatusCodes.OK).json({ message: "If the email exists, OTP has been sent" });
    const code = generateOtpCode();
    const expiresAt = new Date(Date.now() + env.OTP_TTL_MIN * 60 * 1000);
    await OtpToken.create({ userId: user._id, code, expiresAt, purpose: "PASSWORD_RESET", otpVersion: user.otpVersion });
    await sendMail({ to: user.email, subject: "Password reset OTP", html: `<p>Your OTP is <b>${code}</b></p>` });
    return res.status(StatusCodes.OK).json({ message: "If the email exists, OTP has been sent" });
}

export async function resetPassword(req: Request, res: Response) {
    const { email, code, newPassword } = req.body as { email: string; code: string; newPassword: string };
    const user = await User.findOne({ email });
    if (!user) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid request" });
    const token = await OtpToken.findOne({ userId: user._id, purpose: "PASSWORD_RESET" }).sort({ createdAt: -1 });
    if (!token || token.code !== code || token.expiresAt < new Date() || token.otpVersion !== user.otpVersion) {
        return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid or expired OTP" });
    }
    user.passwordHash = await hashPassword(newPassword);
    user.otpVersion += 1;
    await user.save();
    await OtpToken.deleteMany({ userId: user._id, purpose: "PASSWORD_RESET" });
    return res.status(StatusCodes.OK).json({ message: "Password reset successful" });
}