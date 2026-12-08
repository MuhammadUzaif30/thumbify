import { CookieOptions, Request } from "express";

const isProd = process.env.NODE_ENV === "production";

export const SESSION_COOKIE_NAME = "connect.sid";
export const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

// Shared by the session middleware and res.clearCookie() on logout, so the
// cookie is cleared with exactly the attributes it was set with.
export const sessionCookieOptions: CookieOptions = {
    path: "/",
    httpOnly: true,
    secure: isProd,
    // frontend and backend are on different *.vercel.app domains,
    // so in production the cookie must be "none" (requires secure: true)
    sameSite: isProd ? "none" : "lax",
};

/** Issue a new session id (prevents session fixation). Call before storing login state. */
export const regenerateSession = (req: Request) =>
    new Promise<void>((resolve, reject) => {
        req.session.regenerate((err) => (err ? reject(err) : resolve()));
    });
