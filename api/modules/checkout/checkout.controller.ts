import type { Request, Response } from "express";
import checkoutService from "./checkout.service.ts";

const createCheckoutSession = async (req: Request, res: Response) => {
  // Identity comes from the verified JWT/session (verifyBuyer middleware).
  const buyerId = req.auth?.id;
  const buyerEmail = req.auth?.email || "";
  const productId = typeof req.body?.productId === "string" ? req.body.productId.trim() : "";
  if (!buyerId) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }
  if (!buyerEmail || !productId) {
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