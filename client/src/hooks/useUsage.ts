import { useCallback, useEffect, useState } from "react";
import api from "../configs/api";
import { useAuth } from "../context/AuthContext";

export interface DailyUsage {
    used: number;
    limit: number;
    remaining: number;
    resetsAt: string;
}

// Loads how many generations the logged-in user has left today.
export function useUsage() {
    const { isLoggedIn } = useAuth();
    const [usage, setUsage] = useState<DailyUsage | null>(null);

    const refresh = useCallback(async () => {
        if (!isLoggedIn) {
            setUsage(null);
            return;
        }
        try {
            const { data } = await api.get<DailyUsage>("/api/user/usage");
            setUsage(data);
        } catch {
            // The meter is informational: if it fails, the page still works without it.
            setUsage(null);
        }
    }, [isLoggedIn]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return { usage, refresh };
}
