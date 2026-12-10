import mongoose, { Document, Model } from "mongoose";
import { PLANS, type Plan } from "../configs/plans.js";

export interface IUser extends Document {
    name: string;
    email: string;
    password?: string;
    googleId?: string;
    plan: Plan;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    subscriptionStatus?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

const UserSchema = new mongoose.Schema<IUser>(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, unique: true, lowercase: true },
        // hidden from queries by default; use .select("+password") where it's needed (login).
        // Not required: accounts created with "Sign in with Google" have no password.
        password: { type: String, select: false },
        // Google account id ("sub") for users who signed in with Google
        googleId: { type: String, select: false, index: true, sparse: true },
        // Users created before billing existed have no plan field and are treated as "free".
        plan: { type: String, enum: PLANS, default: "free" },
        // Stripe ids are internal: hidden from queries (and API responses) unless selected.
        stripeCustomerId: { type: String, select: false, index: true, sparse: true },
        stripeSubscriptionId: { type: String, select: false },
        subscriptionStatus: { type: String },
    },
    { timestamps: true }
);

const User: Model<IUser> =
    mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
