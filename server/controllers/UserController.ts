import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import Thumbnail from "../models/Thumbnail.js";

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

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid thumbnail id" });
    }

    const thumbnail = await Thumbnail.findOne({ userId, _id: id, deletedAt: null });
    if (!thumbnail) return res.status(404).json({ message: "Thumbnail not found" });

    res.json({ thumbnail });
  } catch (error) {
    next(error);
  }
};