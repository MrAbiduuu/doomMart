"use client";

import { useState } from "react";
import { ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";

export function ContinueToCheckout({ productId }: { productId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startCheckout() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const payload = (await response.json()) as { url?: string; message?: string };
      if (!response.ok || !payload.url) throw new Error(payload.message || "We couldn’t start secure checkout. Please try again.");
      window.location.assign(payload.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn’t start secure checkout. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" disabled={busy} onClick={startCheckout} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <LockKeyhole className="size-4" aria-hidden="true" />}
        {busy ? "Preparing secure checkout…" : "Continue to secure checkout"}
        {!busy && <ArrowRight className="size-4" aria-hidden="true" />}
      </button>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    </div>
  );
}
