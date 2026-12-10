import { useEffect, useState } from "react";
import { ZapIcon } from "lucide-react";
import type { DailyUsage } from "../hooks/useUsage";

function timeUntil(iso: string): string {
    const ms = Math.max(0, new Date(iso).getTime() - Date.now());
    const totalMinutes = Math.ceil(ms / 60_000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export default function UsageMeter({ usage, compact = false }: { usage: DailyUsage; compact?: boolean }) {
    // Re-render every minute so the countdown stays current.
    const [, setTick] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => setTick(t => t + 1), 60_000);
        return () => clearInterval(timer);
    }, []);

    const percentLeft = usage.limit > 0 ? (usage.remaining / usage.limit) * 100 : 0;
    const barColor = usage.remaining === 0 ? "bg-red-500" : percentLeft <= 30 ? "bg-amber-400" : "bg-pink-500";

    return (
        <div className={`rounded-xl border border-white/10 bg-black/20 ${compact ? "px-4 py-3" : "p-4"}`}>
            <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 text-zinc-200">
                    <ZapIcon className="size-4 text-pink-400" />
                    {usage.remaining === 0
                        ? "Daily limit reached"
                        : `${usage.remaining} of ${usage.limit} generations left today`}
                </span>
                <span className="text-xs text-zinc-500">resets in {timeUntil(usage.resetsAt)}</span>
            </div>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className={`h-full rounded-full ${barColor} transition-all duration-500`} style={{ width: `${percentLeft}%` }} />
            </div>
        </div>
    );
}
