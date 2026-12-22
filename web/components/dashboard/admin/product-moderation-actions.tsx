"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type ProductModerationActionsProps = {
  productId: string;
};

const buttonBase = "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-wait disabled:opacity-50";

export function ProductModerationActions({ productId }: ProductModerationActionsProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"reject" | null>(null);
  const [reason, setReason] = useState("");
  const [confirming, setConfirming] = useState<"archive" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run(path: string, method: "PATCH" | "DELETE", body?: Record<string, unknown>) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(path, {
        method,
        headers: body ? { "content-type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string } | null;
        setMessage(payload?.message || "The action failed. Please try again.");
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setMessage("The action failed. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function moderateStatus(status: "approved" | "rejected") {
    if (status === "rejected" && !reason.trim()) {
      setMessage("A rejection reason is required.");
      return;
    }
    const done = await run(`/api/admin/products/${encodeURIComponent(productId)}/status`, "PATCH", {
      status,
      ...(status === "rejected" ? { reason: reason.trim() } : {}),
    });
    if (done) {
      setMode(null);
      setReason("");
    }
  }

  return (
    <div className="flex min-w-[220px] flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={busy} onClick={() => void moderateStatus("approved")} className={`${buttonBase} border-primary/30 bg-primary/10 text-primary hover:bg-primary/20`}>
          Approve
        </button>
        <button type="button" disabled={busy} onClick={() => setMode(mode === "reject" ? null : "reject")} className={`${buttonBase} border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20`}>
          Reject
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (confirming !== "archive") {
              setConfirming("archive");
              return;
            }
            void run(`/api/admin/products/${encodeURIComponent(productId)}`, "PATCH").then(() => setConfirming(null));
          }}
          className={`${buttonBase} border-border bg-background text-foreground hover:bg-muted`}
        >
          {confirming === "archive" ? "Confirm archive?" : "Archive"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (confirming !== "delete") {
              setConfirming("delete");
              return;
            }
            void run(`/api/admin/products/${encodeURIComponent(productId)}`, "DELETE").then(() => setConfirming(null));
          }}
          className={`${buttonBase} border-destructive/30 bg-background text-destructive hover:bg-destructive/10`}
        >
          {confirming === "delete" ? "Confirm delete?" : "Delete"}
        </button>
      </div>

      {mode === "reject" ? (
        <div className="rounded-lg border border-destructive/25 bg-destructive/5 p-2">
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={2}
            placeholder="Rejection reason (required)"
            className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <div className="mt-1.5 flex gap-2">
            <button type="button" disabled={busy} onClick={() => void moderateStatus("rejected")} className={`${buttonBase} border-destructive/30 bg-destructive/15 text-destructive`}>
              Confirm rejection
            </button>
            <button type="button" onClick={() => { setMode(null); setReason(""); }} className={`${buttonBase} border-border bg-background text-foreground`}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {message ? <p className="text-xs text-destructive">{message}</p> : null}
    </div>
  );
}
