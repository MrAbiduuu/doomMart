"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function ProductArchiveButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function archive() {
    setBusy(true);
    setMessage(null);
    const toastId = toast.loading("Archiving product...");
    try {
      const response = await fetch(`/api/seller/products/${encodeURIComponent(productId)}/archive`, {
        method: "PATCH",
      });
      if (!response.ok) {
        const msg = "Could not archive this product.";
        setMessage(msg);
        toast.error(msg, { id: toastId });
        return;
      }
      setConfirming(false);
      toast.success("Product archived.", { id: toastId });
      router.refresh();
    } catch {
      const msg = "Could not archive this product.";
      setMessage(msg);
      toast.error(msg, { id: toastId });
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => {
          if (!confirming) {
            setConfirming(true);
            return;
          }
          void archive();
        }}
        disabled={busy}
        className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-wait disabled:opacity-50"
      >
        {busy ? "Archiving…" : confirming ? "Confirm archive?" : "Archive"}
      </button>
      {message ? <span className="text-xs text-destructive">{message}</span> : null}
    </span>
  );
}

export function ProductDeleteButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    setMessage(null);
    const toastId = toast.loading("Deleting product...");
    try {
      const response = await fetch(`/api/seller/products/${encodeURIComponent(productId)}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const msg = "Could not delete this product.";
        setMessage(msg);
        toast.error(msg, { id: toastId });
        return;
      }
      setConfirming(false);
      toast.success("Product deleted.", { id: toastId });
      router.refresh();
    } catch {
      const msg = "Could not delete this product.";
      setMessage(msg);
      toast.error(msg, { id: toastId });
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => {
          if (!confirming) {
            setConfirming(true);
            return;
          }
          void remove();
        }}
        disabled={busy}
        className="rounded-lg border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive transition-colors hover:bg-destructive/20 disabled:cursor-wait disabled:opacity-50"
      >
        {busy ? "Deleting…" : confirming ? "Confirm delete?" : "Delete"}
      </button>
      {message ? <span className="text-xs text-destructive">{message}</span> : null}
    </span>
  );
}
