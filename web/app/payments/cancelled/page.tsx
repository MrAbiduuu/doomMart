import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";

export const metadata: Metadata = {
  title: "Checkout cancelled",
  description: "Your DoomMart checkout was cancelled.",
};

type PaymentCancelledPageProps = { searchParams: Promise<{ productId?: string }> };

export default async function PaymentCancelledPage({ searchParams }: PaymentCancelledPageProps) {
  const { productId } = await searchParams;

  return (
    <main className="min-h-[65svh] px-5 py-12 sm:px-8 sm:py-16">
      <section className="mx-auto w-full max-w-xl rounded-2xl border border-border bg-card p-6 sm:p-8">
        <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
          <ShoppingBag className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-primary uppercase">DoomMart checkout</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Checkout cancelled</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          No worries - you were not charged. Your product is still waiting for you whenever you&apos;re ready.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {productId ? (
            <Link
              href={`/payments?productId=${encodeURIComponent(productId)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Resume checkout <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : null}
          <Link
            href="/explore"
            className="inline-flex items-center rounded-xl border border-border px-5 py-2.5 text-sm font-semibold transition hover:bg-secondary"
          >
            Continue shopping
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl px-2 py-2.5 text-sm font-medium text-muted-foreground transition hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Back home
          </Link>
        </div>
      </section>
    </main>
  );
}
