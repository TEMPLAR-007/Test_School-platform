import { NextFunction, Request, Response } from "express";
import { StatusCodes, getReasonPhrase } from "http-status-codes";

export class HttpError extends Error {
    statusCode: number;
    details?: unknown;

    constructor(statusCode: number, message?: string, details?: unknown) {
        super(message ?? getReasonPhrase(statusCode));
        this.statusCode = statusCode;
        this.details = details;
    }
}

export function notFoundHandler(_req: Request, res: Response) {
    res.status(StatusCodes.NOT_FOUND).json({ message: "Route not found" });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
    if (err instanceof HttpError) {
        return res.status(err.statusCode).json({ message: err.message, details: err.details });
    }
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Internal server error" });
}