import express from "express";
import { getGoogleConfig, googleLogin, loginUser, logoutUser, registerUser, verifyUser } from "../controllers/AuthControllers.js";
import protect from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { loginLimiter, registerLimiter } from "../configs/rateLimits.js";
import { googleAuthSchema, loginSchema, registerSchema } from "../validation/schemas.js";

const AuthRouter = express.Router();

AuthRouter.post("/register", registerLimiter, validate(registerSchema), registerUser);
AuthRouter.post("/login", loginLimiter, validate(loginSchema), loginUser);
AuthRouter.get("/google/config", getGoogleConfig);
AuthRouter.post("/google", loginLimiter, validate(googleAuthSchema), googleLogin);
AuthRouter.get("/verify", protect, verifyUser);
AuthRouter.post("/logout", protect, logoutUser);

export default AuthRouter;
