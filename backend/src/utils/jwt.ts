import jwt from "jsonwebtoken";
import { env } from "../config/env";

export type JwtUserPayload = {
    userId: string;
    role: "Admin" | "Student" | "Supervisor";
    tokenVersion?: number;
};

export function signAccessToken(payload: JwtUserPayload): string {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: `${env.JWT_ACCESS_TTL_MIN}m` });
}

export function signRefreshToken(payload: JwtUserPayload): string {
    return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: `${env.JWT_REFRESH_TTL_DAYS}d` });
}

export function verifyAccessToken(token: string): JwtUserPayload {
    return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtUserPayload;
}

export function verifyRefreshToken(token: string): JwtUserPayload {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtUserPayload;
}