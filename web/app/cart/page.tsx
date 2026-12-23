import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Package, ShieldCheck, ShoppingBag } from "lucide-react";

import { CartCheckoutButton } from "@/components/cart/cart-checkout-button";
import { ClearCartButton, RemoveFromCartButton } from "@/components/cart/cart-item-actions";
import { getServerSession } from "@/lib/auth-session";
import { getCart } from "@/lib/cart";
import { getUserRole } from "@/lib/rbac";

export const metadata: Metadata = {
  title: "Your cart",
  description: "Review the digital products in your DoomMart cart before checking out.",
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

type CartPageProps = { searchParams: Promise<{ status?: string }> };

export default async function CartPage({ searchParams }: CartPageProps) {
  const { status } = await searchParams;

  const session = await getServerSession();
  if (!session?.user) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent("/cart")}`);
  }
  if (getUserRole(session.user) !== "buyer") {
    redirect("/");
  }

  const cart = await getCart(session.user.id);
  const availableItems = cart.items.filter((item) => item.available);

  return (
    <main className="min-h-[65svh] px-5 py-12 sm:px-8 sm:py-16">
      <section className="mx-auto w-full max-w-5xl">
        <Link href="/explore" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary">
          <ArrowLeft className="size-4" aria-hidden="true" /> Continue shopping
        </Link>

        <div className="mt-7">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">DoomMart cart</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Your cart</h1>
          <p className="mt-2 text-muted-foreground">
            {cart.items.length > 0
              ? `${cart.count} ${cart.count === 1 ? "item" : "items"} ready for secure checkout.`
              : "Digital products you add will appear here."}
          </p>
        </div>

        {status === "cancelled" ? (
          <div role="status" className="mt-6 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
            Checkout was cancelled - you were not charged. Your cart is still here.
          </div>
        ) : null}

        {cart.error ? (
          <div className="mt-6 rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
            <h2 className="text-lg font-semibold text-foreground">Cart couldn&apos;t be loaded</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{cart.error}</p>
          </div>
        ) : cart.items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border bg-card px-6 py-14 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-secondary text-primary">
              <ShoppingBag className="size-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">Your cart is empty</h2>
            <p className="mt-1 text-sm text-muted-foreground">Find something you love and it will show up here.</p>
            <Link href="/explore" className="mt-5 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
              Explore products
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
            <ul className="space-y-3">
              {cart.items.map((item) => (
                <li key={item.productId} className="flex gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-24">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill unoptimized sizes="96px" className="object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center text-xs font-semibold text-primary">
                        <Package className="size-6" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link href={`/products/${encodeURIComponent(item.productId)}`} className="line-clamp-2 font-semibold text-foreground transition-colors hover:text-primary">
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.category || "Digital product"}
                          {item.sellerName ? ` · by ${item.sellerName}` : ""}
                        </p>
                        {!item.available ? (
                          <p className="mt-2 inline-flex rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-medium text-destructive">
                            No longer available - remove it to continue
                          </p>
                        ) : null}
                      </div>
                      <p className="shrink-0 text-sm font-semibold text-foreground">
                        {item.price !== null ? money.format(item.price) : "—"}
                      </p>
                    </div>
                    <div className="mt-3">
                      <RemoveFromCartButton productId={item.productId} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <aside className="h-fit rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h2 className="text-lg font-semibold">Order summary</h2>
              <div className="mt-5 flex justify-between gap-4 text-sm text-muted-foreground">
                <span>
                  Subtotal ({availableItems.length} {availableItems.length === 1 ? "item" : "items"})
                </span>
                <span className="font-medium text-foreground">{money.format(cart.subtotal)}</span>
              </div>
              <div className="mt-4 border-t border-border pt-4">
                <div className="flex justify-between gap-4 font-semibold">
                  <span>Total</span>
                  <span>{money.format(cart.subtotal)}</span>
                </div>
              </div>
              <div className="mt-5">
                <CartCheckoutButton disabled={availableItems.length === 0} />
              </div>
              <div className="mt-4 flex justify-center">
                <ClearCartButton />
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs leading-5 text-muted-foreground">
                <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" /> Payment details are handled securely by Stripe.
              </p>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
