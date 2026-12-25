import { Router } from "express";
import authController from "./auth.controller.js";
import { verifyToken } from "../../src/middleware/auth.js";
export const authRouter = Router();
authRouter.get("/session", verifyToken, authController.session);
authRouter.post("/sign-out", authController.signOut);
