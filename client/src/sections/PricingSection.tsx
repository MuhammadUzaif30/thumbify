'use client'
import SectionTitle from "../components/SectionTitle"
import { pricingData } from "../data/pricing";
import type { IPricing } from "../types";
import { CheckIcon } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import api from "../configs/api";
import { loginPath } from "../configs/authRedirect";

export default function PricingSection() {
    const [hovered, setHovered] = useState<number | null>(null);
    const [redirecting, setRedirecting] = useState<string | null>(null);
    const { isLoggedIn, user } = useAuth();
    const navigate = useNavigate();
    const currentPlan = user?.plan ?? "free";

    const handleChoosePlan = async (plan: IPricing) => {
        if (!isLoggedIn) {
            toast("Create a free account first, then pick your plan", { icon: "🔒" });
            return navigate(loginPath("/pricing", "signup"));
        }
        // Already subscribed (to this or another plan): changes go through the billing page
        if (currentPlan !== "free") return navigate("/billing");

        setRedirecting(plan.planId);
        try {
            const { data } = await api.post("/api/billing/checkout", { plan: plan.planId });
            window.location.href = data.url; // Stripe Checkout
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error.message);
            setRedirecting(null);
        }
    };

    const buttonLabel = (plan: IPricing) => {
        if (redirecting === plan.planId) return "Redirecting...";
        if (currentPlan === plan.planId) return "Current plan";
        if (currentPlan !== "free") return "Manage plan";
        return "Get Started";
    };

    return (
        <div id="pricing" className="px-4 md:px-16 lg:px-24 xl:px-32">
            <SectionTitle text1="Pricing" text2="Simple pricing" text3="Choose the plan that fits your creation schedule. Cancel anytime." />

            <div
                className="flex flex-wrap items-center justify-center gap-8 mt-20"
                onMouseLeave={() => setHovered(null)}
            >
                {pricingData.map((plan: IPricing, index: number) => {
                    const isHovered = hovered === index;
                    const isPushedBack = hovered !== null && !isHovered;
                    return (
                        // Outer wrapper: entrance animation when scrolled into view
                        <motion.div
                            key={index}
                            className={`relative ${isHovered ? "z-10" : "z-0"}`}
                            initial={{ y: 150, opacity: 0 }}
                            whileInView={{ y: 0, opacity: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.15, type: "spring", stiffness: 320, damping: 70, mass: 1 }}
                        >
                            {/* Inner card: pops out on hover, the others step back */}
                            <motion.div
                                onMouseEnter={() => setHovered(index)}
                                className={`w-72 text-center border p-6 pb-16 rounded-xl relative transition-[border-color,box-shadow] duration-300 ${plan.mostPopular ? 'bg-pink-950' : 'bg-pink-950/30'} ${isHovered ? 'border-pink-500 shadow-2xl shadow-pink-600/40' : 'border-pink-950'}`}
                                animate={{
                                    scale: isHovered ? 1.07 : isPushedBack ? 0.93 : 1,
                                    y: isHovered ? -12 : 0,
                                    opacity: isPushedBack ? 0.5 : 1,
                                    filter: isPushedBack ? "blur(1.5px)" : "blur(0px)",
                                }}
                                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                            >
                                {plan.mostPopular && (
                                    <p className="absolute px-3 text-sm -top-3.5 left-3.5 py-1 bg-pink-400 rounded-full">Most Popular</p>
                                )}
                                {currentPlan === plan.planId && (
                                    <p className="absolute px-3 text-sm -top-3.5 right-3.5 py-1 bg-emerald-500 rounded-full">Your plan</p>
                                )}
                                <p className="font-semibold">{plan.name}</p>
                                <h1 className="text-3xl font-semibold">${plan.price}<span className="text-gray-500 font-normal text-sm">/{plan.period}</span></h1>
                                <ul className="list-none text-slate-300 mt-6 space-y-2">
                                    {plan.features.map((feature, featureIndex) => (
                                        <li key={featureIndex} className="flex items-center gap-2">
                                            <CheckIcon className="size-4.5 text-pink-600" />
                                            <p>{feature}</p>
                                        </li>
                                    ))}
                                </ul>
                                <button
                                    type="button"
                                    onClick={() => handleChoosePlan(plan)}
                                    disabled={redirecting !== null}
                                    className={`w-full py-2.5 rounded-md font-medium mt-7 transition-all active:scale-95 disabled:opacity-60 ${plan.mostPopular ? 'bg-white text-pink-600 hover:bg-slate-200' : 'bg-pink-500 hover:bg-pink-600'}`}
                                >
                                    {buttonLabel(plan)}
                                </button>
                            </motion.div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}