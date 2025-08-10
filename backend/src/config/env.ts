import { z } from "zod";

const toOptional = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

const envSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().default(4000),
    CLIENT_ORIGIN: z.string().url().default("http://localhost:5173"),

    MONGODB_URI: z.string().min(1),

    JWT_ACCESS_SECRET: z.string().min(30),
    JWT_REFRESH_SECRET: z.string().min(30),
    JWT_ACCESS_TTL_MIN: z.coerce.number().default(15),
    JWT_REFRESH_TTL_DAYS: z.coerce.number().default(30),

    SMTP_HOST: z.preprocess(toOptional, z.string().optional()),
    SMTP_PORT: z.preprocess(toOptional, z.coerce.number().optional()),
    SMTP_SECURE: z.preprocess(toOptional, z.union([z.string(), z.boolean()]).optional()),
    SMTP_USER: z.preprocess(toOptional, z.string().optional()),
    SMTP_PASS: z.preprocess(toOptional, z.string().optional()),
    SMTP_FROM: z.preprocess(toOptional, z.string().optional()),

    OTP_TTL_MIN: z.coerce.number().default(10),
    ALLOWED_ORIGINS: z.string().default("http://localhost:5173"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    // eslint-disable-next-line no-console
    console.error("Invalid environment variables", parsed.error.flatten().fieldErrors);
    throw new Error("Invalid environment variables");
}

export const env = parsed.data;