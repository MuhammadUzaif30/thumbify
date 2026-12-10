import mongoose from "mongoose";
import Thumbnail from "../models/Thumbnail.js";
import { DAILY_GENERATION_LIMIT } from "../configs/env.js";

export interface DailyUsage {
    used: number;
    limit: number;
    remaining: number;
    resetsAt: string; // ISO time of the next midnight UTC
}

// Daily quota: count everything created since midnight UTC, including
// soft-deleted thumbnails, so deleting does not give generations back.
export async function getDailyUsage(userId: string): Promise<DailyUsage> {
    const startOfUtcDay = new Date();
    startOfUtcDay.setUTCHours(0, 0, 0, 0);

    const used = await Thumbnail.countDocuments({
        userId,
        // trusted(): sanitizeFilter would otherwise neutralize this $gte operator
        createdAt: mongoose.trusted({ $gte: startOfUtcDay }),
    });

    const resetsAt = new Date(startOfUtcDay);
    resetsAt.setUTCDate(resetsAt.getUTCDate() + 1);

    return {
        used,
        limit: DAILY_GENERATION_LIMIT,
        remaining: Math.max(0, DAILY_GENERATION_LIMIT - used),
        resetsAt: resetsAt.toISOString(),
    };
}
