"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { notifyCartUpdated } from "@/components/cart/use-cart-count";

function useCartMutation() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(url: string, method: "DELETE", successMessage: string): Promise<boolean> {
    setBusy(true);
    setError(null);
    const toastId = toast.loading("Updating cart...");
    try {
      const response = await fetch(url, { method });
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;
      if (!response.ok) {
        throw new Error(payload?.message || "Couldn't update your cart.");
      }
      notifyCartUpdated();
      toast.success(successMessage, { id: toastId });
      router.refresh();
      return true;
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : "Couldn't update your cart.";
      setError(msg);
      toast.error(msg, { id: toastId });
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, run };
}

export function RemoveFromCartButton({ productId }: { productId: string }) {
  const { busy, error, run } = useCartMutation();

  return (
    <div className="text-right">
      <button
        type="button"
        disabled={busy}
        onClick={() => void run(`/api/cart/${encodeURIComponent(productId)}`, "DELETE", "Item removed from cart.")}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60"
      >
        {busy ? (
          <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Trash2 className="size-3.5" aria-hidden="true" />
        )}
        Remove
      </button>
      {error ? (
        <p role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ClearCartButton() {
  const { busy, error, run } = useCartMutation();

  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={() => void run("/api/cart", "DELETE", "Cart cleared.")}
        className="text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-destructive hover:underline disabled:cursor-wait disabled:opacity-60"
      >
        {busy ? "Clearing…" : "Clear cart"}
      </button>
      {error ? (
        <p role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
