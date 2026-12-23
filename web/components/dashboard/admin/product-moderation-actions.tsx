"use client";

import { Archive, Check, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type ProductModerationActionsProps = {
  productId: string;
};

const iconButtonBase =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors disabled:cursor-wait disabled:opacity-50";

const iconClass = "h-4 w-4";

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
      const msg = "A rejection reason is required.";
      setMessage(msg);
      toast.warning(msg);
      return;
    }
    const toastId = toast.loading(status === "approved" ? "Approving product..." : "Rejecting product...");
    const done = await run(`/api/admin/products/${encodeURIComponent(productId)}/status`, "PATCH", {
      status,
      ...(status === "rejected" ? { reason: reason.trim() } : {}),
    });
    if (done) {
      setMode(null);
      setReason("");
      toast.success(status === "approved" ? "Product approved." : "Product rejected.", { id: toastId });
    } else {
      toast.error(status === "approved" ? "Could not approve the product." : "Could not reject the product.", { id: toastId });
    }
  }

  return (
    <div className="flex min-w-[220px] flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void moderateStatus("approved")}
          aria-label="Approve product"
          title="Approve"
          className={`${iconButtonBase} border-primary/30 bg-primary/10 text-primary hover:bg-primary/20`}
        >
          <Check className={iconClass} aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setMode(mode === "reject" ? null : "reject")}
          aria-label="Reject product"
          title="Reject"
          aria-expanded={mode === "reject"}
          className={`${iconButtonBase} border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20`}
        >
          <X className={iconClass} aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (confirming !== "archive") {
              setConfirming("archive");
              toast.info("Click again to confirm archiving this product.");
              return;
            }
            const toastId = toast.loading("Archiving product...");
            void run(`/api/admin/products/${encodeURIComponent(productId)}`, "PATCH").then((ok) => {
              setConfirming(null);
              if (ok) toast.success("Product archived.", { id: toastId });
              else toast.error("Could not archive the product.", { id: toastId });
            });
          }}
          aria-label={confirming === "archive" ? "Confirm archive" : "Archive product"}
          title={confirming === "archive" ? "Confirm archive" : "Archive"}
          className={`${iconButtonBase} ${
            confirming === "archive"
              ? "border-primary/50 bg-primary/15 text-primary ring-2 ring-primary/30"
              : "border-border bg-background text-foreground hover:bg-muted"
          }`}
        >
          {confirming === "archive" ? <Check className={iconClass} aria-hidden="true" /> : <Archive className={iconClass} aria-hidden="true" />}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (confirming !== "delete") {
              setConfirming("delete");
              toast.info("Click again to confirm deleting this product.");
              return;
            }
            const toastId = toast.loading("Deleting product...");
            void run(`/api/admin/products/${encodeURIComponent(productId)}`, "DELETE").then((ok) => {
              setConfirming(null);
              if (ok) toast.success("Product deleted.", { id: toastId });
              else toast.error("Could not delete the product.", { id: toastId });
            });
          }}
          aria-label={confirming === "delete" ? "Confirm delete" : "Delete product"}
          title={confirming === "delete" ? "Confirm delete" : "Delete"}
          className={`${iconButtonBase} ${
            confirming === "delete"
              ? "border-destructive/50 bg-destructive/15 text-destructive ring-2 ring-destructive/30"
              : "border-destructive/30 bg-background text-destructive hover:bg-destructive/10"
          }`}
        >
          {confirming === "delete" ? <Check className={iconClass} aria-hidden="true" /> : <Trash2 className={iconClass} aria-hidden="true" />}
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
            <button
              type="button"
              disabled={busy}
              onClick={() => void moderateStatus("rejected")}
              className={`${iconButtonBase} w-auto gap-1.5 border-destructive/30 bg-destructive/15 px-2.5 text-destructive`}
            >
              <Check className={iconClass} aria-hidden="true" />
              Confirm rejection
            </button>
            <button
              type="button"
              onClick={() => {
                setMode(null);
                setReason("");
              }}
              className={`${iconButtonBase} w-auto gap-1.5 border-border bg-background px-2.5 text-foreground`}
            >
              <X className={iconClass} aria-hidden="true" />
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {message ? <p className="text-xs text-destructive">{message}</p> : null}
    </div>
  );
}
