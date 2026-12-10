import "dotenv/config";
import { TRUST_PROXY } from "./configs/env.js";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import session from "express-session";
import MongoStore from "connect-mongo";
import mongoose from "mongoose";
import connectDB from "./configs/db.js";
import { apiLimiter } from "./configs/rateLimits.js";
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_MS, sessionCookieOptions } from "./configs/session.js";
import AuthRouter from "./routes/AuthRoutes.js";
import ThumbnailRouter from "./routes/ThumbnailRoutes.js";
import UserRouter from "./routes/UserRoutes.js";
import BillingRouter from "./routes/BillingRoutes.js";
import { handleStripeWebhook } from "./controllers/BillingController.js";

declare module "express-session" {
    interface SessionData {
        isLoggedIn: boolean;
        userId: string;
    }
}

const app = express();
const isProd = process.env.NODE_ENV === "production";

// Configurable via TRUST_PROXY (default 1 hop). Needed behind a load balancer so
// secure cookies, https URLs and per-IP rate limits work.
app.set("trust proxy", TRUST_PROXY);

// The local Vite dev server is only allowed outside production.
const allowedOrigins = [
    ...(isProd ? [] : ["http://localhost:5173"]),
    process.env.CLIENT_URL,
].filter(Boolean) as string[];

// Security headers. Cross-Origin-Resource-Policy is "same-site" (helmet's default
// is "same-origin") so the client can display /images/* both in dev
// (localhost:5173 -> localhost:3000) and in production (one domain).
// HSTS keeps helmet's default (1 year, includeSubDomains) without preload.
app.use(helmet({
    crossOriginResourcePolicy: { policy: "same-site" },
    strictTransportSecurity: { maxAge: 365 * 24 * 60 * 60, includeSubDomains: true, preload: false },
}));

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}));

// Stripe webhook: must see the raw body to verify Stripe's signature, so it is
// registered before express.json(). It needs no session or cookies.
app.post("/api/billing/webhook", express.raw({ type: "application/json", limit: "1mb" }), handleStripeWebhook);

app.use(express.json());
app.use("/images", express.static("images"));

// Health check for load balancers / orchestrators. Registered before the session
// middleware so probes never touch the session store.
const DB_STATES: Record<number, string> = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
};
app.get("/health", (req: Request, res: Response) => {
    const state = mongoose.connection.readyState as number;
    if (state === 1) {
        return res.status(200).json({ status: "ok", db: "connected" });
    }
    return res.status(503).json({ status: "error", db: DB_STATES[state] ?? "unknown" });
});

app.use(session({
    name: SESSION_COOKIE_NAME,
    secret: process.env.SESSION_SECRET as string,
    resave: false,
    saveUninitialized: false,
    cookie: { ...sessionCookieOptions, maxAge: SESSION_MAX_AGE_MS },
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI as string,
        collectionName: "sessions",
    }),
}));

app.get("/", (req: Request, res: Response) => {
    res.send("Server is Live!");
});

app.use("/api", apiLimiter);
app.use("/api/auth", AuthRouter);
app.use("/api/thumbnail", ThumbnailRouter);
app.use("/api/user", UserRouter);
app.use("/api/billing", BillingRouter);

// 404 for unmatched routes
app.use((req: Request, res: Response) => {
    res.status(404).json({ message: "Not found" });
});

// Central error handler: log full details server-side, never leak internal
// messages to clients. Only 4xx errors (e.g. malformed JSON body) expose a message.
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
        return next(err);
    }

    let status = Number(err?.status ?? err?.statusCode);
    if (!Number.isInteger(status) || status < 400 || status > 599) {
        status = 500;
    }

    let message = status < 500 && err?.message ? String(err.message) : "Internal server error";
    if (err?.type === "entity.parse.failed") {
        message = "Malformed JSON body";
    } else if (err instanceof mongoose.Error.CastError) {
        status = 400;
        message = "Invalid id";
    }

    if (status >= 500) {
        console.error(`${req.method} ${req.originalUrl} failed:`, err);
    }

    res.status(status).json({ message });
});

// Connect to MongoDB once, then start listening. Exit if the DB is unreachable.
const start = async () => {
    try {
        await connectDB();
    } catch (err) {
        console.error("Failed to connect to MongoDB, exiting:", err);
        process.exit(1);
    }

    const port = process.env.PORT || 3000;
    const server = app.listen(port, () => {
        console.log(`Server is listening on port ${port}`);
    });

    // Graceful shutdown: stop accepting connections, let in-flight requests
    // finish, close the DB connection, then exit. Force-exit after 10s.
    let shuttingDown = false;
    const shutdown = (signal: string) => {
        if (shuttingDown) return;
        shuttingDown = true;
        console.log(`${signal} received, shutting down gracefully...`);

        setTimeout(() => {
            console.error("Graceful shutdown timed out, forcing exit");
            process.exit(1);
        }, 10_000).unref();

        server.close(async (err) => {
            if (err) console.error("Error closing HTTP server:", err);
            try {
                await mongoose.disconnect();
            } catch (dbErr) {
                console.error("Error disconnecting from MongoDB:", dbErr);
            }
            process.exit(err ? 1 : 0);
        });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
};

start();

export default app;
