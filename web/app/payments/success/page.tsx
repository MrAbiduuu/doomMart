import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock3, ReceiptText } from "lucide-react";
import type Stripe from "stripe";

import { stripe } from "@/lib/stripe";
import { recordStripePayment } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Payment complete",
  description: "Your DoomMart payment has been confirmed.",
};

function formatAmount(cents: number, currency: string | null): string {
  const code = (currency ?? "usd").toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: code }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${code}`;
  }
}

type PaymentSuccessPageProps = { searchParams: Promise<{ session_id?: string }> };

export default async function PaymentSuccessPage({ searchParams }: PaymentSuccessPageProps) {
  const { session_id: sessionId } = await searchParams;
  if (!sessionId) {
    redirect("/payments/failure?reason=missing-session");
  }

  let session: Stripe.Checkout.Session | null = null;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["line_items"] });
  } catch {
    session = null;
  }

  if (!session || session.status === "expired") {
    redirect("/payments/failure?reason=unverified");
  }
  if (session.status === "open") {
    redirect("/");
  }

  const paid = session.payment_status === "paid";
  const recordedPayment = paid ? await recordStripePayment(session) : null;
  const productId = typeof session.metadata?.productId === "string" ? session.metadata.productId : null;
  const email = session.customer_details?.email ?? null;
  const amount = session.amount_total !== null ? formatAmount(session.amount_total, session.currency) : null;
  const productName = session.line_items?.data[0]?.description ?? null;

  if (!paid) {
    return (
      <main className="min-h-[65svh] px-5 py-12 sm:px-8 sm:py-16">
        <section className="mx-auto w-full max-w-xl rounded-2xl border border-border bg-card p-6 sm:p-8">
          <span className="grid size-14 place-items-center rounded-full bg-amber-500/10 text-amber-600">
            <Clock3 className="size-7" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">Payment is processing</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Your payment was submitted and is waiting for the bank to confirm it. This can take a few minutes for
            some payment methods. We&apos;ll email you{email ? ` at ${email}` : ""} as soon as it clears.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/dashboard/buyer/purchases" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
              View purchases <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href="/explore" className="inline-flex items-center rounded-xl border border-border px-5 py-2.5 text-sm font-semibold transition hover:bg-secondary">
              Keep exploring
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[65svh] px-5 py-12 sm:px-8 sm:py-16">
      <section className="mx-auto w-full max-w-xl rounded-2xl border border-primary/25 bg-card p-6 sm:p-8">
        <span className="grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-primary uppercase">DoomMart checkout</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Payment successful</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Thank you for your purchase. Your order is confirmed and your digital product is ready.
        </p>

        <dl className="mt-6 space-y-3 rounded-xl border border-border bg-background/40 p-4 text-sm">
          {productName ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Product</dt>
              <dd className="text-right font-medium">{productName}</dd>
            </div>
          ) : null}
          {amount ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Amount paid</dt>
              <dd className="font-semibold">{amount}</dd>
            </div>
          ) : null}
          {email ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Receipt email</dt>
              <dd className="text-right font-medium">{email}</dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-4 border-t border-border pt-3">
            <dt className="text-muted-foreground">Reference</dt>
            <dd className="font-mono text-xs text-muted-foreground">{session.id}</dd>
          </div>
        </dl>

        {recordedPayment ? (
          <p className="mt-3 text-xs text-muted-foreground">Your receipt has been saved. Reference {recordedPayment.transactionId}</p>
        ) : (
          <p className="mt-3 text-xs text-amber-600">
            We verified this payment with Stripe, but couldn&apos;t save the receipt yet. Keep this reference: {session.id}
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/dashboard/buyer/purchases" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
            <ReceiptText className="size-4" aria-hidden="true" /> View purchases
          </Link>
          {productId ? (
            <Link href={`/products/${encodeURIComponent(productId)}`} className="inline-flex items-center rounded-xl border border-border px-5 py-2.5 text-sm font-semibold transition hover:bg-secondary">
              Back to product
            </Link>
          ) : null}
          <Link href="/explore" className="inline-flex items-center rounded-xl border border-border px-5 py-2.5 text-sm font-semibold transition hover:bg-secondary">
            Keep exploring
          </Link>
        </div>
      </section>
    </main>
  );
}
