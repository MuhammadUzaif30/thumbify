import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { loginPath } from "../configs/authRedirect";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import { CheckCircle2Icon, CreditCardIcon, ExternalLinkIcon, Loader2Icon, SparklesIcon } from "lucide-react";
import SoftBackdop from "../components/SoftBackdop";
import UsageMeter from "../components/UsageMeter";
import { useAuth } from "../context/AuthContext";
import { useUsage } from "../hooks/useUsage";
import api from "../configs/api";
import type { Plan } from "../../assets/assets";

interface BillingInfo {
    plan: Plan;
    planName: string;
    dailyLimit: number;
    subscriptionStatus: string | null;
    canManage: boolean;
    paymentsEnabled: boolean;
    plans: { id: Exclude<Plan, "free">; name: string; price: number; dailyLimit: number }[];
}

const statusLabel: Record<string, string> = {
    active: "Active",
    trialing: "Trial",
    past_due: "Payment overdue",
    canceled: "Canceled",
    unpaid: "Unpaid",
    incomplete: "Incomplete",
    incomplete_expired: "Expired",
};

export default function Billing() {
    const { isLoggedIn, authLoading, user, setUser } = useAuth();
    const { usage, refresh: refreshUsage } = useUsage();
    const [searchParams, setSearchParams] = useSearchParams();
    const [billing, setBilling] = useState<BillingInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [openingPortal, setOpeningPortal] = useState(false);
    const [waitingForUpgrade, setWaitingForUpgrade] = useState(searchParams.get("checkout") === "success");

    const loadBilling = useCallback(async () => {
        try {
            const { data } = await api.get<BillingInfo>("/api/billing");
            setBilling(data);
            return data;
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error.message);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (authLoading) return;
        if (isLoggedIn) loadBilling();
        else setLoading(false);
    }, [isLoggedIn, authLoading, loadBilling]);

    // After checkout, Stripe tells our server about the payment via a webhook, which can
    // take a few seconds. Poll until the new plan shows up.
    useEffect(() => {
        if (!waitingForUpgrade || !isLoggedIn) return;
        let attempts = 0;
        const timer = setInterval(async () => {
            attempts += 1;
            const data = await loadBilling();
            if (data && data.plan !== "free") {
                clearInterval(timer);
                setWaitingForUpgrade(false);
                setSearchParams({}, { replace: true });
                if (user) setUser({ ...user, plan: data.plan });
                refreshUsage();
                toast.success(`You're now on the ${data.planName} plan!`);
            } else if (attempts >= 10) {
                clearInterval(timer);
                setWaitingForUpgrade(false);
                toast("Payment received. Your plan will update shortly; refresh this page in a minute.", { icon: "⏳" });
            }
        }, 2000);
        return () => clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [waitingForUpgrade, isLoggedIn]);

    const openPortal = async () => {
        setOpeningPortal(true);
        try {
            const { data } = await api.post("/api/billing/portal");
            window.location.href = data.url;
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error.message);
            setOpeningPortal(false);
        }
    };

    if (!isLoggedIn && !loading) {
        return (
            <>
                <SoftBackdop />
                <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
                    <h1 className="text-2xl font-medium">Please log in to see your billing</h1>
                    <Link to={loginPath("/billing")} className="mt-6 rounded-full bg-pink-600 px-6 py-2.5 transition hover:bg-pink-700">Log in</Link>
                </div>
            </>
        );
    }

    const isPaid = billing && billing.plan !== "free";

    return (
        <>
            <SoftBackdop />
            <div className="min-h-screen px-4 pt-32 md:px-16 lg:px-24 xl:px-32">
                <div className="mx-auto max-w-3xl">
                    <h1 className="text-3xl font-medium">Billing</h1>
                    <p className="mt-2 text-slate-400">Your plan, daily limit and subscription.</p>

                    {waitingForUpgrade && (
                        <div className="mt-6 flex items-center gap-3 rounded-xl border border-emerald-700/60 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200">
                            <Loader2Icon className="size-4 animate-spin" />
                            Payment successful! Activating your plan...
                        </div>
                    )}

                    {loading || !billing ? (
                        <div className="mt-8 h-56 animate-pulse rounded-2xl border border-white/10 bg-white/5" />
                    ) : (
                        <motion.div
                            className="mt-8 space-y-6"
                            initial={{ y: 30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 240, damping: 70, mass: 1 }}
                        >
                            <div className={`rounded-2xl border p-6 ${isPaid ? "border-pink-600 bg-pink-950/40" : "border-white/10 bg-white/5"}`}>
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <p className="text-sm text-slate-400">Current plan</p>
                                        <p className="mt-1 flex items-center gap-2 text-2xl font-semibold">
                                            {isPaid && <SparklesIcon className="size-5 text-pink-400" />}
                                            {billing.planName}
                                        </p>
                                        <p className="mt-1 text-sm text-slate-400">
                                            {billing.dailyLimit} thumbnails per day
                                            {billing.subscriptionStatus && isPaid && (
                                                <> · <span className={billing.subscriptionStatus === "active" ? "text-emerald-400" : "text-amber-300"}>
                                                    {statusLabel[billing.subscriptionStatus] ?? billing.subscriptionStatus}
                                                </span></>
                                            )}
                                        </p>
                                    </div>

                                    {billing.canManage && billing.paymentsEnabled ? (
                                        <button
                                            type="button"
                                            onClick={openPortal}
                                            disabled={openingPortal}
                                            className="flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm transition hover:bg-white/10 disabled:opacity-60"
                                        >
                                            <CreditCardIcon className="size-4" />
                                            {openingPortal ? "Opening..." : "Manage subscription"}
                                            <ExternalLinkIcon className="size-3.5 text-slate-400" />
                                        </button>
                                    ) : (
                                        !isPaid && (
                                            <Link to="/pricing" className="rounded-full bg-pink-600 px-5 py-2.5 text-sm transition hover:bg-pink-700">
                                                Upgrade
                                            </Link>
                                        )
                                    )}
                                </div>

                                {usage && <div className="mt-6"><UsageMeter usage={usage} compact /></div>}
                            </div>

                            {!billing.paymentsEnabled && (
                                <p className="rounded-xl border border-amber-700/50 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
                                    Payments aren't switched on yet, so plans can't be bought right now.
                                </p>
                            )}

                            <div>
                                <h2 className="text-lg font-medium">Plans</h2>
                                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                    {billing.plans.map(plan => (
                                        <div
                                            key={plan.id}
                                            className={`rounded-xl border p-4 ${billing.plan === plan.id ? "border-pink-600 bg-pink-950/40" : "border-white/10 bg-white/5"}`}
                                        >
                                            <p className="flex items-center justify-between font-medium">
                                                {plan.name}
                                                {billing.plan === plan.id && <CheckCircle2Icon className="size-4 text-emerald-400" />}
                                            </p>
                                            <p className="mt-1 text-2xl font-semibold">${plan.price}<span className="text-sm font-normal text-slate-500">/month</span></p>
                                            <p className="mt-1 text-sm text-slate-400">{plan.dailyLimit} thumbnails / day</p>
                                        </div>
                                    ))}
                                </div>
                                {!isPaid && (
                                    <p className="mt-4 text-sm text-slate-400">
                                        Compare features and subscribe on the <Link to="/pricing" className="text-pink-400 hover:underline">Pricing page</Link>.
                                    </p>
                                )}
                                {isPaid && (
                                    <p className="mt-4 text-sm text-slate-400">
                                        To switch plans, cancel in "Manage subscription", then pick a new plan once it ends.
                                    </p>
                                )}
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>
        </>
    );
}
