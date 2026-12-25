import { Router } from "express";
import authController from "./auth.controller.ts";
import { verifyToken } from "../../src/middleware/auth.ts";

export const authRouter = Router();

authRouter.get("/session", verifyToken, authController.session);
authRouter.post("/sign-out", authController.signOut);
