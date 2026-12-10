import { NextFunction, Request, Response } from "express";
import Thumbnail from "../models/Thumbnail.js";
import { getDailyUsage } from "../services/usage.js";

// Get all thumbnails of the logged-in user
export const getUsersThumbnails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.session;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const thumbnails = await Thumbnail.find({ userId, deletedAt: null }).sort({ createdAt: -1 });
    res.json({ thumbnails });
  } catch (error) {
    next(error);
  }
};

// Get a single thumbnail of the logged-in user
export const getThumbnailById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.session;
    const { id } = req.params;

    // id format is checked by the idParamSchema middleware
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const thumbnail = await Thumbnail.findOne({ userId, _id: id, deletedAt: null });
    if (!thumbnail) return res.status(404).json({ message: "Thumbnail not found" });

    res.json({ thumbnail });
  } catch (error) {
    next(error);
  }
};
// Get how many generations the logged-in user has left today
export const getUsage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.session;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    res.json(await getDailyUsage(userId));
  } catch (error) {
    next(error);
  }
};
