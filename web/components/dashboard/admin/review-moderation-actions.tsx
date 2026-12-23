"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const buttonBase = "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-wait disabled:opacity-50";

export function ReviewModerationActions({ reviewId }: { reviewId: string }) {
  const router = useRouter();
  const [removing, setRemoving] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function remove() {
    if (!reason.trim()) {
      const msg = "A moderation reason is required.";
      setMessage(msg);
      toast.warning(msg);
      return;
    }
    setBusy(true);
    setMessage(null);
    const toastId = toast.loading("Removing review...");
    try {
      const response = await fetch(`/api/admin/reviews/${encodeURIComponent(reviewId)}`, {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reason: reason.trim() }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string } | null;
        const msg = payload?.message || "Could not remove this review.";
        setMessage(msg);
        toast.error(msg, { id: toastId });
        return;
      }
      setRemoving(false);
      setReason("");
      toast.success("Review removed.", { id: toastId });
      router.refresh();
    } catch {
      const msg = "Could not remove this review.";
      setMessage(msg);
      toast.error(msg, { id: toastId });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-w-[180px] flex-col gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={() => setRemoving(!removing)}
        className={`${buttonBase} w-fit border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20`}
      >
        Remove review
      </button>

      {removing ? (
        <div className="rounded-lg border border-destructive/25 bg-destructive/5 p-2">
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={2}
            placeholder="Moderation reason (required)"
            className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <div className="mt-1.5 flex gap-2">
            <button type="button" disabled={busy} onClick={() => void remove()} className={`${buttonBase} border-destructive/30 bg-destructive/15 text-destructive`}>
              Confirm removal
            </button>
            <button type="button" onClick={() => { setRemoving(false); setReason(""); }} className={`${buttonBase} border-border bg-background text-foreground`}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {message ? <p className="text-xs text-destructive">{message}</p> : null}
    </div>
  );
}
