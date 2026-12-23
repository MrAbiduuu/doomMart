"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, LoaderCircle, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { notifyCartUpdated } from "@/components/cart/use-cart-count";
import { cn } from "@/lib/utils";

type AddToCartButtonProps = {
  productId: string;
  productName?: string;
  /** "compact" is the icon-only variant used on product cards. */
  variant?: "full" | "compact";
  className?: string;
};

export function AddToCartButton({ productId, productName, variant = "full", className }: AddToCartButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function addToCart() {
    setBusy(true);
    setError(null);
    const toastId = toast.loading("Adding to cart...");
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;

      if (response.status === 401) {
        toast.info("Please sign in to add items to your cart.", { id: toastId });
        router.push(`/sign-in?callbackUrl=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (!response.ok) {
        throw new Error(payload?.message || "Couldn't add this to your cart.");
      }

      setAdded(true);
      notifyCartUpdated();
      toast.success(productName ? `${productName} added to cart.` : "Added to cart.", { id: toastId });
      router.refresh();
      window.setTimeout(() => setAdded(false), 2500);
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : "Couldn't add this to your cart.";
      setError(msg);
      toast.error(msg, { id: toastId });
    } finally {
      setBusy(false);
    }
  }

  const label = busy ? "Adding…" : added ? "Added" : "Add to Cart";
  const Icon = busy ? LoaderCircle : added ? Check : ShoppingCart;

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={() => void addToCart()}
        disabled={busy}
        aria-label={productName ? `Add ${productName} to cart` : "Add to cart"}
        title={error ?? undefined}
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-all duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60",
          added && "border-primary bg-primary text-primary-foreground",
          className
        )}
      >
        <Icon className={cn("size-4", busy && "animate-spin")} aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => void addToCart()}
        disabled={busy}
        className={cn(
          "inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-primary/40 bg-secondary/40 px-6 text-sm font-semibold whitespace-nowrap text-foreground transition hover:-translate-y-0.5 hover:border-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-70 sm:w-auto",
          added && "border-primary bg-primary/10 text-primary"
        )}
      >
        <Icon className={cn("size-4", busy && "animate-spin")} aria-hidden="true" />
        {label}
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
