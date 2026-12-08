import express from "express";
import { loginUser, logoutUser, registerUser, verifyUser } from "../controllers/AuthControllers.js";
import protect from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { loginLimiter, registerLimiter } from "../configs/rateLimits.js";
import { loginSchema, registerSchema } from "../validation/schemas.js";

const AuthRouter = express.Router();

AuthRouter.post("/register", registerLimiter, validate(registerSchema), registerUser);
AuthRouter.post("/login", loginLimiter, validate(loginSchema), loginUser);
AuthRouter.get("/verify", protect, verifyUser);
AuthRouter.post("/logout", protect, logoutUser);

export default AuthRouter;
