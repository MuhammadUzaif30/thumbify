import type { IPricing } from "../types";

export const pricingData: IPricing[] = [
    {
        planId: "basic",
        name: "Basic",
        price: 29,
        period: "month",
        features: [
            "25 AI thumbnails / day",
            "HD Resolution",
            "Basic Templates",
            "No Watermark",
            "Email Support"
        ],
        mostPopular: false
    },
    {
        planId: "pro",
        name: "Pro",
        price: 79,
        period: "month",
        features: [
            "60 AI thumbnails / day",
            "Premium Templates",
            "4K Resolution",
            "A/B Testing Tools",
            "Priority Support",
            "Custom Fonts",
            "Brand Kit Analysis"
        ],
        mostPopular: true
    },
    {
        planId: "enterprise",
        name: "Enterprise",
        price: 199,
        period: "month",
        features: [
            "150 AI thumbnails / day",
            "Everything in Pro",
            "API Access",
            "Team Collaboration",
            "Custom Branding",
            "Dedicated Account Manager"
        ],
        mostPopular: false
    }
];