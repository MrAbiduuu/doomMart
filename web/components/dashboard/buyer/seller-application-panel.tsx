"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Clock3, Send, Store, XCircle } from "lucide-react";
import { toast } from "sonner";

import type { SellerApplication } from "@/lib/seller-applications";

const POLL_INTERVAL_MS = 8000;

function formatDate(value: string | null): string {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function SellerApplicationPanel({
  initialApplication,
}: {
  initialApplication: SellerApplication | null;
}) {
  const [application, setApplication] = useState<SellerApplication | null>(initialApplication);
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live status: while the request is pending, poll until the admin decides.
  useEffect(() => {
    if (application?.status !== "pending") {
      return;
    }
    let active = true;
    const timer = setInterval(async () => {
      try {
        const response = await fetch("/api/buyer/seller-application", { cache: "no-store" });
        if (!response.ok) {
          return;
        }
        const payload = (await response.json()) as { application?: SellerApplication | null };
        if (active) {
          setApplication(payload.application ?? null);
        }
      } catch {
        // Keep waiting; the next tick retries.
      }
    }, POLL_INTERVAL_MS);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [application?.status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const toastId = toast.loading("Submitting seller application...");
    try {
      const response = await fetch("/api/buyer/seller-application", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ storeName, storeDescription }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { message?: string; application?: SellerApplication | null }
        | null;
      if (!response.ok) {
        const msg = payload?.message || "We couldn't send your request. Please try again.";
        setError(msg);
        toast.error(msg, { id: toastId });
        return;
      }
      setApplication(payload?.application ?? null);
      setStoreName("");
      setStoreDescription("");
      toast.success("Seller application submitted. An admin will review it.", { id: toastId });
    } catch {
      const msg = "We couldn't send your request. Please try again.";
      setError(msg);
      toast.error(msg, { id: toastId });
    } finally {
      setBusy(false);
    }
  }

  if (application?.status === "approved") {
    return (
      <section className="rounded-2xl border border-primary/30 bg-primary/5 p-6 sm:p-8">
        <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-xl font-semibold text-foreground">Request approved</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The admin approved your seller request{application.storeName ? ` for ${application.storeName}` : ""} on{" "}
          {formatDate(application.updatedAt) || "record"}. Your account now has the seller role - you can open your
          seller dashboard and start publishing products.
        </p>
        <Link
          href="/dashboard/seller"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          Go to seller dashboard <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  if (application?.status === "pending") {
    return (
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <span className="grid size-12 place-items-center rounded-full bg-secondary text-secondary-foreground">
          <Clock3 className="size-6" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-xl font-semibold text-foreground">Request pending</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your seller request was sent to the admin on {formatDate(application.createdAt) || "record"}. This page
          updates automatically as soon as it is reviewed.
        </p>
        <dl className="mt-5 space-y-2 rounded-xl border border-border bg-background/40 p-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Store name</dt>
            <dd className="text-right font-medium text-foreground">{application.storeName || "—"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Status</dt>
            <dd className="font-medium text-foreground">Pending admin review</dd>
          </div>
        </dl>
      </section>
    );
  }

  const denied = application?.status === "rejected" ? application : null;

  return (
    <div className="space-y-6">
      {denied ? (
        <div role="alert" className="rounded-2xl border border-destructive/25 bg-destructive/5 p-5">
          <p className="flex items-center gap-2 font-semibold text-destructive">
            <XCircle className="size-5" aria-hidden="true" /> Request denied
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {denied.rejectionReason
              ? `The admin denied your request: ${denied.rejectionReason}`
              : "The admin denied your request."}{" "}
            You can update your details and send a new request below.
          </p>
        </div>
      ) : null}

      <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <Store className="size-5 text-primary" aria-hidden="true" />
          Seller request
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Tell the admin what you want to sell. They will approve or deny your request.
        </p>

        <label className="mt-6 block">
          <span className="text-sm font-medium text-foreground">Store name</span>
          <input
            value={storeName}
            onChange={(event) => setStoreName(event.target.value)}
            required
            minLength={2}
            maxLength={80}
            placeholder="e.g. Abid Digital Studio"
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        <label className="mt-4 block">
          <span className="text-sm font-medium text-foreground">What will you sell?</span>
          <textarea
            value={storeDescription}
            onChange={(event) => setStoreDescription(event.target.value)}
            required
            minLength={10}
            maxLength={1000}
            rows={4}
            placeholder="Describe your products and experience as a creator..."
            className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        {error ? (
          <p role="alert" className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-wait disabled:opacity-70"
        >
          <Send className="size-4" aria-hidden="true" />
          {busy ? "Sending request..." : "Send request to admin"}
        </button>
      </form>
    </div>
  );
}
