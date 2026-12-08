import express from "express";
import { loginUser, logoutUser, registerUser, verifyUser } from "../controllers/AuthControllers.js";
import protect from "../middlewares/auth.js";
import { loginLimiter, registerLimiter } from "../configs/rateLimits.js";

const AuthRouter = express.Router();

AuthRouter.post("/register", registerLimiter, registerUser);
AuthRouter.post("/login", loginLimiter, loginUser);
AuthRouter.get("/verify", protect, verifyUser);
AuthRouter.post("/logout", protect, logoutUser);

export default AuthRouter;
