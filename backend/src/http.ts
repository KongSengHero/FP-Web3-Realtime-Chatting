import type { ErrorRequestHandler, RequestHandler } from "express";
import multer from "multer";
import * as z from "zod";

declare module "express-session" {
    interface SessionData {
        userId: string;
    }
}

// An error whose message is safe to show the user.
export class HttpError extends Error {
    constructor(
        public status: number,
        message: string,
    ) {
        super(message);
    }
}

// Validate untrusted input; a failure becomes a 400 listing every problem.
export function parse<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
    const result = schema.safeParse(data);
    if (!result.success) throw new HttpError(400, result.error.issues.map((i) => i.message).join(". "));
    return result.data;
}

// Escape LIKE wildcards so user text matches literally.
export const escapeLike = (text: string) => text.replace(/[\\%_]/g, (c) => `\\${c}`);

export const requireAuth: RequestHandler = (req, _res, next) => {
    if (!req.session.userId) throw new HttpError(401, "Please log in first");
    next();
};

// Last middleware: known errors keep their message, everything else is a generic 500 (details only in the server log).
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof HttpError) {
        res.status(err.status).json({ error: err.message });
    } else if (err instanceof multer.MulterError) {
        const message = err.code === "LIMIT_FILE_SIZE" ? "Image must be 2 MB or smaller" : "Only one image can be uploaded";
        res.status(400).json({ error: message });
    } else {
        console.error(err);
        res.status(500).json({ error: "Something went wrong. Please try again." });
    }
};
