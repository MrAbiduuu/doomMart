import { Router } from "express";
import aiController from "./ai.controller.js";
import recommendations from "./ai.recommendations.js";
export const aiRouter = Router();
aiRouter.post("/chat", aiController.chat);
aiRouter.post("/recommendations", recommendations.recommend);
