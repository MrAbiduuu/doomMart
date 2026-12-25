import express, { Router } from "express";
import { ok, fail } from "../../src/utilities/api-response.js";
export const webhooksRouter = Router();
// Stripe webhook receiver (Stage 07 contract). Raw-body signature verification is handled in the Next.js web app
// (/api/webhooks/stripe). This Express endpoint is exposed for architecture completeness and can be wired with
// STRIPE_WEBHOOK_SECRET + raw body middleware when the API becomes the webhook target.
webhooksRouter.post("/stripe", express.raw({ type: "application/json" }), (req, res) => {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) {
        res.status(503).json(fail("Stripe webhooks are not configured for the API service."));
        return;
    }
    // Signature verification requires the Stripe SDK/raw payload contract; keep safe default.
    res.status(501).json(fail("Stripe webhook verification is currently handled by the web app endpoint /api/webhooks/stripe."));
});
