"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";
import { toast } from "sonner";

export function CartCheckoutButton({ disabled = false }: { disabled?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function checkout() {
    setBusy(true);
    setError(null);
    const toastId = toast.loading("Preparing secure checkout...");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fromCart: true }),
      });
      const payload = (await response.json().catch(() => null)) as { url?: string; message?: string } | null;

      if (response.status === 401) {
        toast.info("Please sign in to continue to checkout.", { id: toastId });
        router.push(`/sign-in?callbackUrl=${encodeURIComponent("/cart")}`);
        return;
      }
      if (!response.ok || !payload?.url) {
        throw new Error(payload?.message || "We couldn't start secure checkout. Please try again.");
      }
      toast.success("Redirecting to Stripe checkout...", { id: toastId });
      window.location.assign(payload.url);
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : "We couldn't start secure checkout. Please try again.";
      setError(msg);
      toast.error(msg, { id: toastId });
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        disabled={busy || disabled}
        onClick={() => void checkout()}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <LockKeyhole className="size-4" aria-hidden="true" />
        )}
        {busy ? "Preparing secure checkout…" : "Checkout with Stripe"}
        {!busy ? <ArrowRight className="size-4" aria-hidden="true" /> : null}
      </button>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
