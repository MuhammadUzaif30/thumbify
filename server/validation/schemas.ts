import { z } from "zod";
import { ASPECT_RATIOS, COLOR_SCHEMES, THUMBNAIL_STYLES } from "../models/Thumbnail.js";
import { PAID_PLANS } from "../configs/plans.js";

// Length limits for user input
export const NAME_MAX_LENGTH = 50;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_BYTES = 72; // bcrypt ignores everything after 72 bytes
export const TITLE_MAX_LENGTH = 100; // matches the client's maxLength
export const PROMPT_MAX_LENGTH = 500;

/** A required string field with readable "missing" / "wrong type" messages. */
const requiredString = (label: string) =>
    z.string({
        error: (issue) =>
            issue.input === undefined || issue.input === null
                ? `${label} is required`
                : `${label} must be a string`,
    });

const email = requiredString("Email")
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Invalid email address" }));

export const registerSchema = z.object({
    name: requiredString("Name")
        .trim()
        .min(1, { error: "Name is required" })
        .max(NAME_MAX_LENGTH, { error: `Name must be at most ${NAME_MAX_LENGTH} characters` }),
    email,
    password: requiredString("Password")
        .min(PASSWORD_MIN_LENGTH, {
            error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
        })
        .refine((value) => Buffer.byteLength(value, "utf8") <= PASSWORD_MAX_BYTES, {
            error: `Password must be at most ${PASSWORD_MAX_BYTES} bytes`,
        }),
});

// Sign in with Google: the ID token (a JWT) from Google's button
export const googleAuthSchema = z.object({
    credential: requiredString("Google credential")
        .min(1, { error: "Google credential is required" })
        .max(4096, { error: "Google credential is too long" }),
});

// No minimum length on login, so existing users with shorter passwords can still sign in.
export const loginSchema = z.object({
    email,
    password: requiredString("Password")
        .min(1, { error: "Password is required" })
        .refine((value) => Buffer.byteLength(value, "utf8") <= PASSWORD_MAX_BYTES, {
            error: `Password must be at most ${PASSWORD_MAX_BYTES} bytes`,
        }),
});

export const generateThumbnailSchema = z.object({
    title: requiredString("Title")
        .trim()
        .min(1, { error: "Title is required" })
        .max(TITLE_MAX_LENGTH, { error: `Title must be at most ${TITLE_MAX_LENGTH} characters` }),
    // the client sends "" when there are no additional details
    prompt: z
        .string({ error: "Prompt must be a string" })
        .trim()
        .max(PROMPT_MAX_LENGTH, { error: `Prompt must be at most ${PROMPT_MAX_LENGTH} characters` })
        .optional(),
    style: z.enum(THUMBNAIL_STYLES, {
        error: `Style must be one of: ${THUMBNAIL_STYLES.join(", ")}`,
    }),
    aspect_ratio: z
        .enum(ASPECT_RATIOS, { error: `Aspect ratio must be one of: ${ASPECT_RATIOS.join(", ")}` })
        .optional(),
    color_scheme: z
        .enum(COLOR_SCHEMES, { error: `Color scheme must be one of: ${COLOR_SCHEMES.join(", ")}` })
        .optional(),
    text_overlay: z.boolean({ error: "text_overlay must be a boolean" }).optional(),
});

// Strict 24-hex check: mongoose.isValidObjectId also accepts any 12-character string.
export const idParamSchema = z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, { error: "Invalid id" }),
});

// Billing: the client only picks a paid plan id; prices live on the server
export const checkoutSchema = z.object({
    plan: z.enum(PAID_PLANS, { error: "Please choose a valid plan" }),
});
