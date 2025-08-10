import { ZodError, ZodTypeAny } from "zod";
import { Request, Response, NextFunction } from "express";
import { StatusCodes } from "http-status-codes";

export function validate(schema: ZodTypeAny) {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            req.body = schema.parse(req.body);
            next();
        } catch (err) {
            if (err instanceof ZodError) {
                return res.status(StatusCodes.BAD_REQUEST).json({ message: "Validation error", issues: err.issues });
            }
            return next(err);
        }
    };
}