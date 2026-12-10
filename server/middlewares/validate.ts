import { NextFunction, Request, Response } from "express";
import { z } from "zod";

type Target = "body" | "params";

/**
 * Validate req.body or req.params against a zod schema.
 * On failure respond 400 with the first issue as the message.
 * For the body, the parsed data replaces req.body (unknown fields are dropped,
 * strings are trimmed/normalized).
 */
const validate =
    (schema: z.ZodType, target: Target = "body") =>
    (req: Request, res: Response, next: NextFunction) => {
        const input = req[target];

        if (target === "body" && (input === null || typeof input !== "object" || Array.isArray(input))) {
            return res.status(400).json({ message: "Request body must be a JSON object" });
        }

        const result = schema.safeParse(input);
        if (!result.success) {
            const issue = result.error.issues[0];
            return res.status(400).json({ message: issue?.message ?? "Invalid request" });
        }

        if (target === "body") {
            req.body = result.data;
        }
        next();
    };

export default validate;
