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

// Express "trust proxy" setting, so req.ip / req.secure / req.protocol reflect the
// real client behind load balancers. Accepts:
//   a hop count ("1" = one proxy, e.g. an ALB; "2" = CloudFront -> ALB),
//   "true" / "false", or a comma-separated list of IPs/subnets ("loopback, 10.0.0.0/8").
// Defaults to 1. Avoid "true": clients could then spoof their IP and bypass rate limits.
const parseTrustProxy = (raw: string | undefined): boolean | number | string => {
    const value = raw?.trim();
    if (!value) return 1;
    if (value === "true") return true;
    if (value === "false") return false;
    if (/^\d+$/.test(value)) return Number(value);
    return value;
};

export const TRUST_PROXY = parseTrustProxy(process.env.TRUST_PROXY);
