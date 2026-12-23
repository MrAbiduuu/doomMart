import "server-only";

import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;
 
if (!secretKey) {
  throw new Error("STRIPE_SECRET_KEY is not set. Add it to your environment before starting the server.");
}

/**
 * Server-side Stripe client.
 *
 * Never import this from a client component - `server-only` enforces that.
 * Docs: https://docs.stripe.com/checkout/quickstart
 */
export const stripe = new Stripe(secretKey);
