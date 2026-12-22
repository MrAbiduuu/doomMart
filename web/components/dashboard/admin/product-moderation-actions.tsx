"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ProductModerationActions({ productId, status }: { productId: string; status: string }) {
  const router = useRouter();
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState("");
  const pending = status.toLowerCase() === "pending";

  async function update(action: "approve" | "dismiss") {
    setBusyAction(action);
    setError("");
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(productId)}/${action}`, { method: "POST" });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof payload.message === "string" ? payload.message : "Product update failed.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Product update failed.");
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {pending ? (
        <>
          <button type="button" onClick={() => update("approve")} disabled={busyAction !== null} className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50">
            {busyAction === "approve" ? "Approving…" : "Approve"}
          </button>
          <button type="button" onClick={() => update("dismiss")} disabled={busyAction !== null} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50">
            {busyAction === "dismiss" ? "Dismissing…" : "Dismiss"}
          </button>
        </>
      ) : null}
      {error ? <p role="alert" className="w-full text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
