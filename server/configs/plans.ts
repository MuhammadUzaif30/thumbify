import { DAILY_GENERATION_LIMIT } from "./env.js";

// Subscription plans. The server is the source of truth for prices and limits:
// the client only sends a plan id, never an amount.
export const PLANS = ["free", "basic", "pro", "enterprise"] as const;
export type Plan = (typeof PLANS)[number];

export const PAID_PLANS = ["basic", "pro", "enterprise"] as const;
export type PaidPlan = (typeof PAID_PLANS)[number];

export const PAID_PLAN_DETAILS: Record<PaidPlan, { name: string; priceCents: number; dailyLimit: number }> = {
    basic: { name: "Basic", priceCents: 29_00, dailyLimit: 25 },
    pro: { name: "Pro", priceCents: 79_00, dailyLimit: 60 },
    enterprise: { name: "Enterprise", priceCents: 199_00, dailyLimit: 150 },
};

export const isPaidPlan = (value: unknown): value is PaidPlan =>
    typeof value === "string" && (PAID_PLANS as readonly string[]).includes(value);

// Free accounts use DAILY_GENERATION_LIMIT (env, default 10).
export const dailyLimitFor = (plan: Plan | undefined): number =>
    plan && isPaidPlan(plan) ? PAID_PLAN_DETAILS[plan].dailyLimit : DAILY_GENERATION_LIMIT;

export const planName = (plan: Plan | undefined): string =>
    plan && isPaidPlan(plan) ? PAID_PLAN_DETAILS[plan].name : "Free";
