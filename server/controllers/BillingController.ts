import { NextFunction, Request, Response } from "express";
import Stripe from "stripe";
import User from "../models/User.js";
import { stripe, STRIPE_WEBHOOK_SECRET } from "../configs/stripe.js";
import { PAID_PLAN_DETAILS, PAID_PLANS, dailyLimitFor, isPaidPlan, planName, type PaidPlan, type Plan } from "../configs/plans.js";

const NOT_CONFIGURED = { message: "Payments are not configured on this server." };

// Where Stripe sends the browser back to after checkout / the billing portal.
const clientUrl = (req: Request) =>
    (process.env.CLIENT_URL || req.get("origin") || "http://localhost:5173").replace(/\/+$/, "");

// Subscription statuses that keep the paid plan. Anything else falls back to "free".
const ACTIVE_STATUSES = new Set<Stripe.Subscription.Status>(["active", "trialing", "past_due"]);

// GET /api/billing: the user's plan and the plans on offer
export const getBilling = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = await User.findById(req.session.userId).select("plan subscriptionStatus +stripeCustomerId");
        if (!user) return res.status(401).json({ message: "Invalid user" });

        const plan: Plan = user.plan ?? "free";
        res.json({
            plan,
            planName: planName(plan),
            dailyLimit: dailyLimitFor(plan),
            subscriptionStatus: user.subscriptionStatus ?? null,
            canManage: Boolean(user.stripeCustomerId),
            paymentsEnabled: Boolean(stripe),
            plans: PAID_PLANS.map((id) => ({
                id,
                name: PAID_PLAN_DETAILS[id].name,
                price: PAID_PLAN_DETAILS[id].priceCents / 100,
                dailyLimit: PAID_PLAN_DETAILS[id].dailyLimit,
            })),
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/billing/checkout { plan }: start a Stripe Checkout for a subscription
export const createCheckoutSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!stripe) return res.status(503).json(NOT_CONFIGURED);

        const plan = req.body.plan as PaidPlan; // validated by checkoutSchema
        const userId = req.session.userId!;
        const user = await User.findById(userId).select("name email plan +stripeCustomerId");
        if (!user) return res.status(401).json({ message: "Invalid user" });

        if (isPaidPlan(user.plan)) {
            return res.status(409).json({
                message: `You're already on the ${planName(user.plan)} plan. Use "Manage subscription" on the Billing page to change or cancel it.`,
            });
        }

        // One Stripe customer per user, created on first checkout
        if (!user.stripeCustomerId) {
            const customer = await stripe.customers.create({
                email: user.email,
                name: user.name,
                metadata: { userId },
            });
            user.stripeCustomerId = customer.id;
            await user.save();
        }

        const details = PAID_PLAN_DETAILS[plan];
        const base = clientUrl(req);
        const session = await stripe.checkout.sessions.create({
            mode: "subscription",
            customer: user.stripeCustomerId,
            client_reference_id: userId,
            line_items: [
                {
                    quantity: 1,
                    price_data: {
                        currency: "usd",
                        unit_amount: details.priceCents,
                        recurring: { interval: "month" },
                        product_data: { name: `Thumblify ${details.name}` },
                    },
                },
            ],
            metadata: { userId, plan },
            subscription_data: { metadata: { userId, plan } },
            success_url: `${base}/billing?checkout=success`,
            cancel_url: `${base}/pricing?checkout=cancelled`,
        });

        res.json({ url: session.url });
    } catch (error) {
        next(error);
    }
};

// POST /api/billing/portal: open Stripe's billing portal to manage or cancel
export const createPortalSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!stripe) return res.status(503).json(NOT_CONFIGURED);

        const user = await User.findById(req.session.userId).select("+stripeCustomerId");
        if (!user?.stripeCustomerId) {
            return res.status(400).json({ message: "You don't have a subscription yet." });
        }

        const portal = await stripe.billingPortal.sessions.create({
            customer: user.stripeCustomerId,
            return_url: `${clientUrl(req)}/billing`,
        });
        res.json({ url: portal.url });
    } catch (error) {
        next(error);
    }
};

// Find the user a Stripe object belongs to: by our metadata first, then by customer id.
const findUserFor = async (metadataUserId: string | undefined, customer: unknown) => {
    if (metadataUserId && /^[0-9a-fA-F]{24}$/.test(metadataUserId)) {
        const user = await User.findById(metadataUserId).select("+stripeCustomerId +stripeSubscriptionId");
        if (user) return user;
    }
    const customerId = typeof customer === "string" ? customer : (customer as { id?: string } | null)?.id;
    if (!customerId) return null;
    return User.findOne({ stripeCustomerId: customerId }).select("+stripeCustomerId +stripeSubscriptionId");
};

const applySubscription = async (subscription: Stripe.Subscription) => {
    const user = await findUserFor(subscription.metadata?.userId, subscription.customer);
    if (!user) {
        console.warn(`Stripe webhook: no user for subscription ${subscription.id}`);
        return;
    }
    // Ignore events about an older subscription once the user has a newer one
    if (user.stripeSubscriptionId && user.stripeSubscriptionId !== subscription.id) return;

    const metadataPlan = subscription.metadata?.plan;
    const keepsPlan = ACTIVE_STATUSES.has(subscription.status) && isPaidPlan(metadataPlan);

    user.plan = keepsPlan ? (metadataPlan as PaidPlan) : "free";
    user.subscriptionStatus = subscription.status;
    user.stripeSubscriptionId = keepsPlan ? subscription.id : undefined;
    await user.save();
    console.log(`Stripe webhook: user ${user.id} is now on plan "${user.plan}" (${subscription.status})`);
};

// POST /api/billing/webhook: Stripe calls this; needs the raw request body to verify the signature
export const handleStripeWebhook = async (req: Request, res: Response) => {
    if (!stripe || !STRIPE_WEBHOOK_SECRET) return res.status(503).json(NOT_CONFIGURED);

    let event: Stripe.Event;
    try {
        event = stripe.webhooks.constructEvent(req.body as Buffer, req.get("stripe-signature") ?? "", STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.warn("Stripe webhook signature check failed:", (err as Error).message);
        return res.status(400).json({ message: "Invalid signature" });
    }

    try {
        switch (event.type) {
            case "checkout.session.completed": {
                const session = event.data.object;
                if (session.mode === "subscription" && session.subscription) {
                    const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
                    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
                    const user = await findUserFor(session.client_reference_id ?? session.metadata?.userId, session.customer);
                    if (user) {
                        // Point the user at this subscription, then apply its status
                        user.stripeSubscriptionId = subscription.id;
                        await user.save();
                    }
                    await applySubscription(subscription);
                }
                break;
            }
            case "customer.subscription.created":
            case "customer.subscription.updated":
            case "customer.subscription.deleted":
                await applySubscription(event.data.object);
                break;
            default:
                break; // other events are not needed
        }
        res.json({ received: true });
    } catch (err) {
        console.error(`Stripe webhook ${event.type} failed:`, err);
        // 500 makes Stripe retry the event later
        res.status(500).json({ message: "Webhook handling failed" });
    }
};
