import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BadgeCheck, ShieldCheck } from "lucide-react";

import { ContinueToCheckout } from "@/components/payments/continue-to-checkout";
import { getServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";
import { formatPrice, getProductById } from "@/lib/home/products";

export const metadata: Metadata = {
  title: "Secure checkout",
  description: "Review your DoomMart order before paying securely with Stripe.",
};

type PaymentsPageProps = { searchParams: Promise<{ productId?: string; status?: string }> };

export default async function PaymentsPage({ searchParams }: PaymentsPageProps) {
  const { productId, status } = await searchParams;
  if (!productId) redirect("/explore");

  const session = await getServerSession();
  if (!session?.user) redirect(`/sign-in?callbackUrl=${encodeURIComponent(`/payments?productId=${productId}`)}`);
  if (getUserRole(session.user) !== "buyer") redirect("/");

  const { product } = await getProductById(productId);
  if (!product) redirect("/explore");

  const price = formatPrice(product.price);
  const image = product.imageURL || product.thumbnail || product.image;

  return (
    <main className="min-h-[65svh] px-5 py-12 sm:px-8 sm:py-16">
      <section className="mx-auto w-full max-w-3xl">
        <Link href={`/products/${encodeURIComponent(product._id || productId)}`} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to product
        </Link>
        <div className="mt-7">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">DoomMart checkout</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Review your order</h1>
          <p className="mt-2 text-muted-foreground">One last look before you continue to secure payment.</p>
        </div>

        {status === "success" ? (
          <div role="status" className="mt-6 rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm leading-6">
            <p className="font-semibold">Thanks for your purchase.</p>
            <p className="mt-1 text-muted-foreground">Stripe has returned you from checkout. Your order is being confirmed.</p>
          </div>
        ) : status === "cancelled" ? (
          <div role="status" className="mt-6 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">Checkout was cancelled. Your product is still here whenever you’re ready.</div>
        ) : null}

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_19rem]">
          <article className="flex gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-28">
              {image ? <Image src={image} alt={product.imageAlt || product.name} fill unoptimized sizes="112px" className="object-cover" /> : <div className="grid h-full place-items-center text-sm font-semibold text-primary">DM</div>}
            </div>
            <div className="min-w-0 flex-1 py-1">
              <p className="text-xs font-medium tracking-wide text-primary uppercase">{product.category || "Digital product"}</p>
              <h2 className="mt-1 line-clamp-2 font-semibold leading-6">{product.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">Digital download · Instant access after confirmed payment</p>
              <p className="mt-3 text-lg font-bold">{price || "Price unavailable"}</p>
            </div>
          </article>

          <aside className="h-fit rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <div className="mt-5 flex justify-between gap-4 text-sm text-muted-foreground"><span>Digital product</span><span className="font-medium text-foreground">{price || "—"}</span></div>
            <div className="mt-4 border-t border-border pt-4"><div className="flex justify-between gap-4 font-semibold"><span>Total</span><span>{price || "—"}</span></div></div>
            <div className="mt-5">
              {status === "success" ? (
                <p className="rounded-lg bg-primary/10 p-3 text-sm font-medium text-foreground">Payment confirmation is being processed.</p>
              ) : price && product.price != null && product.price > 0 ? (
                <ContinueToCheckout productId={String(product._id || productId)} />
              ) : (
                <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">This product isn’t available for checkout right now.</p>
              )}
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs leading-5 text-muted-foreground"><ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" /> Payment details are handled securely by Stripe.</p>
            <p className="mt-2 flex items-center gap-2 text-xs leading-5 text-muted-foreground"><BadgeCheck className="size-4 shrink-0 text-primary" aria-hidden="true" /> Instant digital delivery after payment confirmation.</p>
          </aside>
        </div>
      </section>
    </main>
  );
}
