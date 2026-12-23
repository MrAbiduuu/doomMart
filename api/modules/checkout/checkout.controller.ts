import { timingSafeEqual } from "node:crypto";
import type { Request, Response } from "express";
import checkoutService from "./checkout.service.ts";

const createCheckoutSession = async (req: Request, res: Response) => {
  const expectedKey = process.env.CHECKOUT_API_KEY || "";
  const receivedKey = req.header("x-doommart-checkout-key") || "";
  if (!expectedKey || expectedKey.length !== receivedKey.length || !timingSafeEqual(Buffer.from(expectedKey), Buffer.from(receivedKey))) {
    res.status(401).json({ message: "Unauthorized checkout request." });
    return;
  }

  const buyerId = req.header("x-buyer-id")?.trim();
  const buyerEmail = req.header("x-buyer-email")?.trim();
  const productId = typeof req.body?.productId === "string" ? req.body.productId.trim() : "";
  if (!buyerId || !buyerEmail || !productId) {
    res.status(400).json({ message: "Buyer and product details are required." });
    return;
  }

  try {
    const checkout = await checkoutService.createCheckoutSession({ productId, buyerId, buyerEmail });
    res.status(201).json(checkout);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create checkout session.";
    const status = message === "Product not found." ? 404 : message === "Stripe is not configured." ? 503 : 502;
    res.status(status).json({ message });
  }
};

export default { createCheckoutSession };