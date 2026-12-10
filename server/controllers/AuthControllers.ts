import { NextFunction, Request, Response } from "express";
import User from "../models/User.js";
import bcrypt from "bcrypt";
import { regenerateSession, SESSION_COOKIE_NAME, sessionCookieOptions } from "../configs/session.js";
import { GOOGLE_CLIENT_ID, googleClient } from "../configs/google.js";
import { NAME_MAX_LENGTH } from "../validation/schemas.js";

export const registerUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // validated and normalized by the registerSchema middleware
        const { name, email, password } = req.body;

        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: "User already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();

        // new session id on login state change (prevents session fixation)
        await regenerateSession(req);
        req.session.isLoggedIn = true;
        req.session.userId = newUser._id.toString();

        return res.json({
            message: "Account created successfully",
            user: { _id: newUser._id, name: newUser.name, email: newUser.email, plan: newUser.plan },
        });
    } catch (error) {
        next(error);
    }
};

export const loginUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select("+password");
        if (!user || !user.password) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        // new session id on login state change (prevents session fixation)
        await regenerateSession(req);
        req.session.isLoggedIn = true;
        req.session.userId = user._id.toString();

        return res.json({
            message: "Login successful",
            user: { _id: user._id, name: user.name, email: user.email, plan: user.plan ?? "free" },
        });
    } catch (error) {
        next(error);
    }
};

export const logoutUser = (req: Request, res: Response, next: NextFunction) => {
    req.session.destroy((error: any) => {
        if (error) {
            return next(error);
        }
        res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions);
        return res.json({ message: "Logout successful" });
    });
};

export const verifyUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { userId } = req.session;
        if (!userId) {
            return res.status(401).json({ message: "Not logged in" });
        }

        const user = await User.findById(userId); // password is select:false
        if (!user) {
            return res.status(401).json({ message: "Invalid user" });
        }
        return res.json({ user });
    } catch (error) {
        next(error);
    }
};

// GET /api/auth/google/config: the public Google client id the browser needs for the button
export const getGoogleConfig = (req: Request, res: Response) => {
    res.json({ clientId: GOOGLE_CLIENT_ID || null });
};

// POST /api/auth/google { credential }: sign in (or sign up) with a Google ID token
export const googleLogin = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!googleClient) {
            return res.status(503).json({ message: "Google sign-in is not configured on this server." });
        }

        // Verifies Google's signature, expiry and that the token was issued for our client id
        let payload;
        try {
            const ticket = await googleClient.verifyIdToken({ idToken: req.body.credential, audience: GOOGLE_CLIENT_ID });
            payload = ticket.getPayload();
        } catch {
            return res.status(401).json({ message: "Google sign-in failed. Please try again." });
        }

        if (!payload?.sub || !payload.email || !payload.email_verified) {
            return res.status(401).json({ message: "Your Google account email is not verified." });
        }

        const email = payload.email.toLowerCase();
        let user = await User.findOne({ googleId: payload.sub }).select("+googleId");
        let isNew = false;

        if (!user) {
            // Same email already registered with a password: link Google to it.
            // Safe because Google has verified the user owns this email address.
            user = await User.findOne({ email }).select("+googleId");
            if (user) {
                user.googleId = payload.sub;
                await user.save();
            } else {
                const name = (payload.name || email.split("@")[0]).trim().slice(0, NAME_MAX_LENGTH);
                user = await User.create({ name, email, googleId: payload.sub });
                isNew = true;
            }
        }

        // new session id on login state change (prevents session fixation)
        await regenerateSession(req);
        req.session.isLoggedIn = true;
        req.session.userId = user._id.toString();

        return res.json({
            message: isNew ? "Account created successfully" : "Login successful",
            user: { _id: user._id, name: user.name, email: user.email, plan: user.plan ?? "free" },
        });
    } catch (error) {
        next(error);
    }
};
