"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.AppError = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
class AppError extends Error {
    statusCode;
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        Object.setPrototypeOf(this, new.target.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
const errorHandler = (err, req, res, 
// eslint-disable-next-line @typescript-eslint/no-unused-vars
next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";
    if (err instanceof zod_1.ZodError) {
        statusCode = 400;
        message = err.issues
            .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
            .join(", ");
    }
    else if (err instanceof client_1.Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") {
            statusCode = 409;
            const target = err.meta?.target
                ? ` (${err.meta.target.join(", ")})`
                : "";
            message = `Duplicate field value entered${target}`;
        }
        else if (err.code === "P2025") {
            statusCode = 404;
            message = err.meta?.cause || "Requested record was not found";
        }
    }
    res.status(statusCode).json({
        success: false,
        message,
        data: null,
    });
};
exports.errorHandler = errorHandler;
