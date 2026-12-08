import { NextFunction, Request, Response } from "express";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import Thumbnail, { ColorScheme, ThumbnailStyle } from "../models/Thumbnail.js";
import { DAILY_GENERATION_LIMIT } from "../configs/env.js";

const stylePrompts: Record<ThumbnailStyle, string> = {
    "Bold & Graphic":
        "eye-catching thumbnail, bold typography, high contrast, vibrant saturated colors, dramatic composition, strong focal point, clean graphic shapes, designed to stand out at small sizes",
    "Tech/Futuristic":
        "futuristic thumbnail, sleek modern UI elements, glowing neon accents, holographic effects, dark background with cyan and magenta highlights, digital grid patterns, sci-fi atmosphere",
    "Minimalist":
        "minimalist thumbnail, clean layout, generous negative space, simple geometric shapes, limited color palette, subtle gradients, one clear focal element, uncluttered",
    "Photorealistic":
        "photorealistic thumbnail, ultra-detailed, professional photography, realistic lighting and shadows, shallow depth of field, sharp focus on the subject, cinematic quality",
    "Illustrated":
        "illustrated thumbnail, hand-drawn digital illustration, stylized characters, bold outlines, rich colors, playful and expressive, cartoon-like art style",
};

const colorSchemeDescriptions: Record<ColorScheme, string> = {
    vibrant: "vibrant and energetic colors, high saturation, bold contrasts, eye-catching palette",
    sunset: "warm sunset tones, orange pink and purple hues, soft gradients, cinematic glow",
    forest: "natural green tones, earthy colors, calm and organic palette, fresh atmosphere",
    neon: "neon glow effects, electric blues and pinks, cyberpunk lighting, high contrast glow",
    purple: "purple-dominant color palette, magenta and violet tones, modern and stylish mood",
    monochrome: "black and white color scheme, high contrast, dramatic lighting, timeless aesthetic",
    ocean: "cool blue and teal tones, aquatic color palette, fresh and clean atmosphere",
    pastel: "soft pastel colors, low saturation, gentle tones, calm and dreamy atmosphere",
};

const IMAGES_DIR = "images";

export const generateThumbnail = async (req: Request, res: Response, next: NextFunction) => {
    let thumbnailId: string | undefined;

    try {
        const { userId } = req.session;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // validated and normalized by the generateThumbnailSchema middleware
        const {
            title,
            prompt: user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay,
        } = req.body as {
            title: string;
            prompt?: string;
            style: ThumbnailStyle;
            aspect_ratio?: string;
            color_scheme?: ColorScheme;
            text_overlay?: boolean;
        };

        // Daily quota: count everything created since midnight UTC, including
        // soft-deleted thumbnails, so deleting does not give generations back.
        const startOfUtcDay = new Date();
        startOfUtcDay.setUTCHours(0, 0, 0, 0);
        const generatedToday = await Thumbnail.countDocuments({
            userId,
            // trusted(): sanitizeFilter would otherwise neutralize this $gte operator
            createdAt: mongoose.trusted({ $gte: startOfUtcDay }),
        });
        if (generatedToday >= DAILY_GENERATION_LIMIT) {
            return res.status(429).json({
                message: `Daily limit of ${DAILY_GENERATION_LIMIT} thumbnails reached. Try again tomorrow (resets at midnight UTC).`,
            });
        }

        const thumbnail = await Thumbnail.create({
            userId,
            title,
            user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay,
            isGenerating: true,
        });
        thumbnailId = thumbnail._id.toString();

        // build the prompt
        let prompt = `Create a ${stylePrompts[style]} for: "${title}". `;
        if (color_scheme) {
            prompt += `Use a ${colorSchemeDescriptions[color_scheme]} color scheme. `;
        }
        if (user_prompt) {
            prompt += `Additional details: ${user_prompt}. `;
        }
        if (text_overlay) {
            prompt += `Include bold, readable title text on the thumbnail. `;
        }
        prompt += `Visually stunning, designed to maximize click-through rate. Make it bold, professional and impossible to ignore.`;

        // generate the image with Cloudflare Workers AI (FLUX schnell)
        const cfRes = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${process.env.CF_API_TOKEN}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ prompt: prompt.slice(0, 2000), steps: 6 }),
            }
        );

        const data: any = await cfRes.json();
        if (!cfRes.ok || !data?.result?.image) {
            console.error("Cloudflare error:", JSON.stringify(data));
            throw new Error(data?.errors?.[0]?.message || "Image generation failed");
        }

        const finalBuffer = Buffer.from(data.result.image, "base64");

        // save the image on the server's disk
        const filename = `thumb-${Date.now()}.png`;
        fs.mkdirSync(IMAGES_DIR, { recursive: true });
        fs.writeFileSync(path.join(IMAGES_DIR, filename), finalBuffer);

        thumbnail.prompt_used = prompt;
        const baseUrl = process.env.SERVER_URL || `${req.protocol}://${req.get("host")}`;
        thumbnail.image_url = `${baseUrl}/images/${filename}`;        
        thumbnail.isGenerating = false;
        await thumbnail.save();

        return res.status(201).json({
            message: "Thumbnail generated",
            thumbnail,
        });
    } catch (error) {
        // remove the failed record so no empty cards are left behind
        if (thumbnailId) {
            try {
                await Thumbnail.findByIdAndDelete(thumbnailId);
            } catch (cleanupError) {
                console.error("Failed to remove failed thumbnail record:", cleanupError);
            }
        }

        return next(error);
    }
};

export const deleteThumbnail = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const { userId } = req.session;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Soft delete: keep the record (it still counts toward the daily quota)
        // but hide it from the user. Records without the field count as not deleted.
        const thumbnail = await Thumbnail.findOneAndUpdate(
            { _id: id, userId, deletedAt: null },
            { $set: { deletedAt: new Date() } }
        );
        if (!thumbnail) {
            return res.status(404).json({ message: "Thumbnail not found" });
        }

        // also remove the image file from disk, if there is one
        if (thumbnail.image_url) {
            const filename = path.basename(thumbnail.image_url);
            const filePath = path.join(IMAGES_DIR, filename);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        return res.json({ message: "Thumbnail deleted successfully" });
    } catch (error) {
        return next(error);
    }
};