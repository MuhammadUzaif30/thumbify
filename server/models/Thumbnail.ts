import mongoose, { Document } from "mongoose";

// Single source of truth for the allowed values (used by the schema,
// the controller's prompt maps and the request validation).
export const THUMBNAIL_STYLES = [
    "Bold & Graphic",
    "Tech/Futuristic",
    "Minimalist",
    "Photorealistic",
    "Illustrated",
] as const;
export const ASPECT_RATIOS = ["16:9", "1:1", "9:16"] as const;
export const COLOR_SCHEMES = [
    "vibrant",
    "sunset",
    "forest",
    "neon",
    "purple",
    "monochrome",
    "ocean",
    "pastel",
] as const;

export type ThumbnailStyle = (typeof THUMBNAIL_STYLES)[number];
export type AspectRatio = (typeof ASPECT_RATIOS)[number];
export type ColorScheme = (typeof COLOR_SCHEMES)[number];

export interface IThumbnail extends Document {
    userId: string;
    title: string;
    description?: string;
    style: ThumbnailStyle;
    aspect_ratio?: AspectRatio;
    color_scheme?: ColorScheme;
    text_overlay?: boolean;
    image_url?: string;
    prompt_used?: string;
    user_prompt?: string;
    isGenerating?: boolean;
    deletedAt?: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
}

const ThumbnailSchema = new mongoose.Schema<IThumbnail>(
    {
        userId: { type: String, ref: "User", required: true },
        title: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
        style: {
            type: String,
            required: true,
            enum: THUMBNAIL_STYLES,
        },
        aspect_ratio: {
            type: String,
            enum: ASPECT_RATIOS,
            default: "16:9",
        },
        color_scheme: {
            type: String,
            enum: COLOR_SCHEMES,
        },
        text_overlay: { type: Boolean, default: false },
        image_url: { type: String, default: "" },
        prompt_used: { type: String },
        user_prompt: { type: String },
        isGenerating: { type: Boolean, default: true },
        // soft delete: set when the user deletes the thumbnail. Existing records
        // without this field are treated as not deleted (deletedAt: null matches missing).
        deletedAt: { type: Date, default: null },
    },
    { timestamps: true } // auto-manages createdAt & updatedAt
);

const Thumbnail =
    mongoose.models.Thumbnail || mongoose.model<IThumbnail>("Thumbnail", ThumbnailSchema);

export default Thumbnail;