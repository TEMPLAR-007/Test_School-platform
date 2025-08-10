import nodemailer from "nodemailer";
import { env } from "../config/env";

let transporter: nodemailer.Transporter | null = null;

export function getTransporter(): nodemailer.Transporter | null {
    if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) return null;
    if (transporter) return transporter;
    transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT ?? 587,
        secure: String(env.SMTP_SECURE) === "true",
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
    return transporter;
}

export async function sendMail(options: { to: string; subject: string; html: string; text?: string }): Promise<void> {
    const tx = getTransporter();
    if (!tx) return; // no-op if not configured
    await tx.sendMail({ from: env.SMTP_FROM ?? "no-reply@testschool.local", ...options });
}