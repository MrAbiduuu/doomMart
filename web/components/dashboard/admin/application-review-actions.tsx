"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const buttonBase = "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-wait disabled:opacity-50";

export function ApplicationReviewActions({
  applicationId,
  status,
}: {
  applicationId: string;
  status: string;
}) {
  const router = useRouter();
  const [confirmingApprove, setConfirmingApprove] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run(path: string, body?: Record<string, unknown>) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(path, {
        method: "PATCH",
        headers: body ? { "content-type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string } | null;
        const msg = payload?.message || "The action failed. Please try again.";
        setMessage(msg);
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

  async function approve() {
    if (!confirmingApprove) {
      setConfirmingApprove(true);
      toast.info("Click 'Confirm approve?' again to approve this seller request.");
      return;
    }
    const toastId = toast.loading("Approving seller request...");
    const done = await run(`/api/admin/seller-applications/${encodeURIComponent(applicationId)}/approve`);
    if (done) {
      setConfirmingApprove(false);
      toast.success("Seller request approved.", { id: toastId });
    } else {
      toast.error("Could not approve the seller request.", { id: toastId });
    }
  }

  async function reject() {
    if (!reason.trim()) {
      const msg = "A rejection reason is required.";
      setMessage(msg);
      toast.warning(msg);
      return;
    }
    const toastId = toast.loading("Rejecting seller request...");
    const done = await run(`/api/admin/seller-applications/${encodeURIComponent(applicationId)}/reject`, {
      reason: reason.trim(),
    });
    if (done) {
      setRejecting(false);
      setReason("");
      toast.success("Seller request rejected.", { id: toastId });
    } else {
      toast.error("Could not reject the seller request.", { id: toastId });
    }
  }

  if ((status || "").toLowerCase() !== "pending") {
    return <span className="text-xs font-medium text-muted-foreground capitalize">Reviewed</span>;
  }

  return (
    <div className="flex min-w-[220px] flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={busy} onClick={() => void approve()} className={`${buttonBase} border-primary/30 bg-primary/10 text-primary hover:bg-primary/20`}>
          {confirmingApprove ? "Confirm approve?" : "Approve"}
        </button>
        <button type="button" disabled={busy} onClick={() => setRejecting(!rejecting)} className={`${buttonBase} border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20`}>
          Reject
        </button>
        {confirmingApprove ? (
          <button type="button" onClick={() => setConfirmingApprove(false)} className={`${buttonBase} border-border bg-background text-foreground`}>
            Cancel
          </button>
        ) : null}
      </div>

      {rejecting ? (
        <div className="rounded-lg border border-destructive/25 bg-destructive/5 p-2">
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={2}
            placeholder="Rejection reason (required)"
            className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <div className="mt-1.5 flex gap-2">
            <button type="button" disabled={busy} onClick={() => void reject()} className={`${buttonBase} border-destructive/30 bg-destructive/15 text-destructive`}>
              Confirm rejection
            </button>
            <button type="button" onClick={() => { setRejecting(false); setReason(""); }} className={`${buttonBase} border-border bg-background text-foreground`}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {message ? <p className="text-xs text-destructive">{message}</p> : null}
    </div>
  );
}
