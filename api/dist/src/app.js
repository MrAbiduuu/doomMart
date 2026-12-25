import express from "express";
import router from "./routes/index.js";
import { webhooksRouter } from "../modules/webhooks/webhooks.routes.js";
import { fail } from "./utilities/api-response.js";
const app = express();
// Stripe webhooks need the raw request body for signature verification.
app.use("/api/v1/webhooks", webhooksRouter);
app.use(express.json({ limit: "1mb" }));
app.get("/", (_req, res) => {
    res.json({
        success: true,
        message: "DoomMart API",
        data: { version: "v1", health: "/api/v1/health" },
    });
});
app.use("/api/v1", router);
app.use((_req, res) => {
    res.status(404).json(fail("Route not found."));
});
app.use((err, _req, res, _next) => {
    if (err && typeof err === "object") {
        const name = "name" in err ? err.name : undefined;
        if (name === "JsonWebTokenError" || name === "TokenExpiredError" || name === "NotBeforeError") {
            res.status(401).json(fail("Invalid or expired token."));
            return;
        }
        const status = "status" in err ? err.status : undefined;
        if (typeof status === "number" && status >= 400 && status < 600) {
            const message = "message" in err && typeof err.message === "string"
                ? err.message
                : "Request failed.";
            res.status(status).json(fail(message));
            return;
        }
    }
    console.error("Unhandled API error:", err);
    res.status(500).json(fail("Internal server error."));
});
export default app;
