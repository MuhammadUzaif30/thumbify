import Stripe from "stripe";

// Payments are optional: without STRIPE_SECRET_KEY the app runs normally and the
// billing endpoints answer 503 "Payments are not configured".
const secretKey = process.env.STRIPE_SECRET_KEY?.trim();

export const stripe: Stripe | null = secretKey ? new Stripe(secretKey) : null;

// Signing secret of the webhook endpoint (whsec_...), used to verify that
// webhook calls really come from Stripe.
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET?.trim() || "";

if (stripe) {
    const mode = secretKey!.startsWith("sk_live_") ? "LIVE" : "test";
    console.log(`Stripe payments enabled (${mode} mode)`);
    if (!STRIPE_WEBHOOK_SECRET) {
        console.warn("STRIPE_WEBHOOK_SECRET is not set: plan upgrades from Stripe webhooks will be rejected.");
    }
} else {
    console.log("Stripe payments disabled (STRIPE_SECRET_KEY not set)");
}
