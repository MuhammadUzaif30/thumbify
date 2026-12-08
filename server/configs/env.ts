// Validate required environment variables at startup so a misconfigured
// deployment fails immediately with a clear message instead of at runtime.
// Import this right after "dotenv/config" and before anything that reads process.env.

const required = ["MONGO_URI", "SESSION_SECRET", "CF_ACCOUNT_ID", "CF_API_TOKEN"];

if (process.env.NODE_ENV === "production") {
    // needed for CORS so the deployed frontend can call the API
    required.push("CLIENT_URL");
}

const missing = required.filter((name) => !process.env[name]?.trim());

if (missing.length > 0) {
    console.error(
        `Missing required environment variable(s): ${missing.join(", ")}. ` +
            "Set them in the environment (or server/.env for local development) and restart."
    );
    process.exit(1);
}

// Optional: max thumbnails a user may generate per UTC day (default 10).
const rawDailyLimit = process.env.DAILY_GENERATION_LIMIT?.trim();
const dailyLimit = rawDailyLimit ? Number(rawDailyLimit) : 10;
if (!Number.isInteger(dailyLimit) || dailyLimit < 1) {
    console.error(
        `Invalid DAILY_GENERATION_LIMIT "${rawDailyLimit}": must be a positive integer.`
    );
    process.exit(1);
}

export const DAILY_GENERATION_LIMIT = dailyLimit;
