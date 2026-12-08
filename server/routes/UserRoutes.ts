import express from "express";
import { getThumbnailById, getUsersThumbnails } from "../controllers/UserController.js";
import protect from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { idParamSchema } from "../validation/schemas.js";

const UserRouter = express.Router();

UserRouter.get("/thumbnails", protect, getUsersThumbnails);
UserRouter.get("/thumbnail/:id", protect, validate(idParamSchema, "params"), getThumbnailById);

export default UserRouter;
