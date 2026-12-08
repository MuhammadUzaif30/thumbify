import { Request, Response } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

// Rate limits. Counts are kept in memory, per server instance: with N instances
// the effective limit is N times these values.
// Client IPs come from req.ip, so TRUST_PROXY must match the proxy setup.

const MINUTE = 60 * 1000;

/** All /api routes, per IP. /api/auth/verify is called on every page load. */
export const API_WINDOW_MS = 15 * MINUTE;
export const API_MAX_REQUESTS = 300;

/** POST /api/auth/login, per IP. Only failed attempts count. */
export const LOGIN_WINDOW_MS = 15 * MINUTE;
export const LOGIN_MAX_FAILED_ATTEMPTS = 10;

/** POST /api/auth/register, per IP. Every attempt counts. */
export const REGISTER_WINDOW_MS = 15 * MINUTE;
export const REGISTER_MAX_ATTEMPTS = 10;

/** POST /api/thumbnail/generate, per logged-in user (per IP as a fallback). */
export const GENERATE_WINDOW_MS = 10 * MINUTE;
export const GENERATE_MAX_REQUESTS = 5;

const limitExceeded = (message: string) => (req: Request, res: Response) => {
    res.status(429).json({ message });
};

const common = {
    standardHeaders: "draft-8" as const,
    legacyHeaders: false,
};

export const apiLimiter = rateLimit({
    ...common,
    windowMs: API_WINDOW_MS,
    limit: API_MAX_REQUESTS,
    handler: limitExceeded("Too many requests. Please slow down and try again shortly."),
});

export const loginLimiter = rateLimit({
    ...common,
    windowMs: LOGIN_WINDOW_MS,
    limit: LOGIN_MAX_FAILED_ATTEMPTS,
    skipSuccessfulRequests: true,
    handler: limitExceeded("Too many failed login attempts. Please try again in 15 minutes."),
});

export const registerLimiter = rateLimit({
    ...common,
    windowMs: REGISTER_WINDOW_MS,
    limit: REGISTER_MAX_ATTEMPTS,
    handler: limitExceeded("Too many sign-up attempts. Please try again in 15 minutes."),
});

export const generateLimiter = rateLimit({
    ...common,
    windowMs: GENERATE_WINDOW_MS,
    limit: GENERATE_MAX_REQUESTS,
    keyGenerator: (req: Request) =>
        req.session?.userId ? `user:${req.session.userId}` : ipKeyGenerator(req.ip ?? ""),
    handler: limitExceeded("You're generating too fast. Please wait a few minutes and try again."),
});
