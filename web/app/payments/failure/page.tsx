import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, RefreshCcw, XCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Payment failed",
  description: "Your DoomMart payment could not be completed.",
};

type PaymentFailurePageProps = { searchParams: Promise<{ reason?: string; productId?: string }> };

const REASONS: Record<string, string> = {
  "missing-session": "We couldn't find a payment to verify - the confirmation link looks incomplete.",
  unverified: "We couldn't verify that payment with Stripe. It may have expired or already been refunded.",
  declined: "Your card or payment method was declined by the bank.",
};

export default async function PaymentFailurePage({ searchParams }: PaymentFailurePageProps) {
  const { reason, productId } = await searchParams;
  const message = (reason && REASONS[reason]) || "The payment didn't go through. No charge was completed.";

  return (
    <main className="min-h-[65svh] px-5 py-12 sm:px-8 sm:py-16">
      <section className="mx-auto w-full max-w-xl rounded-2xl border border-destructive/25 bg-card p-6 sm:p-8">
        <span className="grid size-14 place-items-center rounded-full bg-destructive/10 text-destructive">
          <XCircle className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-primary uppercase">DoomMart checkout</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Payment failed</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{message}</p>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          You can try again with the same or a different payment method. If it keeps failing, contact your bank or
          reach out to us.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {productId ? (
            <Link
              href={`/payments?productId=${encodeURIComponent(productId)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              <RefreshCcw className="size-4" aria-hidden="true" /> Try again
            </Link>
          ) : (
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              <RefreshCcw className="size-4" aria-hidden="true" /> Browse products
            </Link>
          )}
          <Link
            href="/contact"
            className="inline-flex items-center rounded-xl border border-border px-5 py-2.5 text-sm font-semibold transition hover:bg-secondary"
          >
            Contact support
          </Link>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 rounded-xl px-2 py-2.5 text-sm font-medium text-muted-foreground transition hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to explore
          </Link>
        </div>
      </section>
    </main>
  );
}
