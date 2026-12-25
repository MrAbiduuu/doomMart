import express, { type Express, type NextFunction, type Request, type Response } from "express";
import router from "./routes/index.ts";
import { webhooksRouter } from "../modules/webhooks/webhooks.routes.ts";
import { fail } from "./utilities/api-response.ts";

const app: Express = express();

// Stripe webhooks need the raw request body for signature verification.
app.use("/api/v1/webhooks", webhooksRouter);

app.use(express.json({ limit: "1mb" }));

app.get("/", (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: "DoomMart API",
    data: { version: "v1", health: "/api/v1/health" },
  });
});

app.use("/api/v1", router);

app.use((_req: Request, res: Response) => {
  res.status(404).json(fail("Route not found."));
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err && typeof err === "object") {
    const name = "name" in err ? (err as { name?: string }).name : undefined;
    if (name === "JsonWebTokenError" || name === "TokenExpiredError" || name === "NotBeforeError") {
      res.status(401).json(fail("Invalid or expired token."));
      return;
    }
    const status = "status" in err ? (err as { status?: unknown }).status : undefined;
    if (typeof status === "number" && status >= 400 && status < 600) {
      const message = "message" in err && typeof (err as { message?: unknown }).message === "string"
        ? (err as { message: string }).message
        : "Request failed.";
      res.status(status).json(fail(message));
      return;
    }
  }
  console.error("Unhandled API error:", err);
  res.status(500).json(fail("Internal server error."));
});

export default app;
