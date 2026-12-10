import express from "express";
import { createCheckoutSession, createPortalSession, getBilling } from "../controllers/BillingController.js";
import protect from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { checkoutSchema } from "../validation/schemas.js";

// The Stripe webhook is not here: it needs the raw body and is mounted in server.ts
// before express.json().
const BillingRouter = express.Router();

BillingRouter.get("/", protect, getBilling);
BillingRouter.post("/checkout", protect, validate(checkoutSchema), createCheckoutSession);
BillingRouter.post("/portal", protect, createPortalSession);

export default BillingRouter;
