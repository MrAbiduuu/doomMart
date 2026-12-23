import productsService from "../products/products.service.ts";

type CheckoutInput = { productId: string; buyerId: string; buyerEmail: string };

async function createCheckoutSession({ productId, buyerId, buyerEmail }: CheckoutInput): Promise<{ url: string; sessionId: string }> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error("Stripe is not configured.");

  const product = await productsService.getProductById(productId);
  if (!product || (product.status && product.status !== "approved")) throw new Error("Product not found.");
  if (!Number.isFinite(product.price) || product.price <= 0) throw new Error("This product has no valid price.");
  const unitAmount = Math.round(product.price * 100);
  if (unitAmount < 50) throw new Error("The product price is below Stripe’s minimum charge.");

  const webUrl = (process.env.DOOMMART_WEB_URL || "http://localhost:3000").replace(/\/$/, "");
  const params = new URLSearchParams({
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(unitAmount),
    "line_items[0][price_data][product_data][name]": product.name,
    customer_email: buyerEmail,
    client_reference_id: buyerId,
    "metadata[buyerId]": buyerId,
    "metadata[productId]": String(product._id || productId),
    success_url: `${webUrl}/payments?status=success&productId=${encodeURIComponent(productId)}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${webUrl}/payments?productId=${encodeURIComponent(productId)}&status=cancelled`,
  });

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
  });
  const payload = await response.json() as { id?: string; url?: string; error?: { message?: string } };
  if (!response.ok || !payload.id || !payload.url) throw new Error(payload.error?.message || "Stripe couldn’t create a checkout session.");
  return { url: payload.url, sessionId: payload.id };
}

export default { createCheckoutSession };