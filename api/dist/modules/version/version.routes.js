import { Router } from "express";
import { ok } from "../../src/utilities/api-response.js";
export const versionRouter = Router();
versionRouter.get("/", (_req, res) => {
    res.json(ok({ name: "doommart-api", version: "v1", environment: process.env.NODE_ENV || "development" }));
});
