import mongoose from "mongoose";
import Thumbnail from "../models/Thumbnail.js";
import User from "../models/User.js";
import { dailyLimitFor } from "../configs/plans.js";

export interface DailyUsage {
    used: number;
    limit: number;
    remaining: number;
    resetsAt: string; // ISO time of the next midnight UTC
}

// Daily quota: count everything created since midnight UTC, including
// soft-deleted thumbnails, so deleting does not give generations back.
// The limit depends on the user's plan.
export async function getDailyUsage(userId: string): Promise<DailyUsage> {
    const startOfUtcDay = new Date();
    startOfUtcDay.setUTCHours(0, 0, 0, 0);

    const [used, user] = await Promise.all([
        Thumbnail.countDocuments({
            userId,
            // trusted(): sanitizeFilter would otherwise neutralize this $gte operator
            createdAt: mongoose.trusted({ $gte: startOfUtcDay }),
        }),
        User.findById(userId).select("plan").lean(),
    ]);

    const limit = dailyLimitFor(user?.plan);
    const resetsAt = new Date(startOfUtcDay);
    resetsAt.setUTCDate(resetsAt.getUTCDate() + 1);

    return {
        used,
        limit,
        remaining: Math.max(0, limit - used),
        resetsAt: resetsAt.toISOString(),
    };
}
