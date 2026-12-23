import { Router } from "express";
import aiController from "./ai.controller.ts";
import recommendations from "./ai.recommendations.ts";

export const aiRouter = Router();
aiRouter.post("/chat", aiController.chat);
aiRouter.post("/recommendations", recommendations.recommend);
