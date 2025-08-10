import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { StatusCodes } from "http-status-codes";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Unauthorized" });
        }
        const token = authHeader.split(" ")[1];
        const payload = verifyAccessToken(token);
        req.user = payload;
        return next();
    } catch {
        return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Unauthorized" });
    }
}

export function requireRoles(roles: Array<"Admin" | "Student" | "Supervisor">) {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(StatusCodes.FORBIDDEN).json({ message: "Forbidden" });
        }
        return next();
    };
}