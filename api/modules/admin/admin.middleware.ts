import { timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

/**
 * Admin endpoints are called server-to-server by the web app, which forwards
 * the verified admin session as an API key plus identity headers.
 */
export function requireAdminKey(req: Request, res: Response, next: NextFunction) {
  const expectedKey = process.env.ADMIN_API_KEY || "";
  const receivedKey = req.header("x-doommart-admin-key") || "";

  if (
    !expectedKey ||
    expectedKey.length !== receivedKey.length ||
    !timingSafeEqual(Buffer.from(expectedKey), Buffer.from(receivedKey))
  ) {
    res.status(401).json({ message: "Admin authorization is required." });
    return;
  }

  next();
}
