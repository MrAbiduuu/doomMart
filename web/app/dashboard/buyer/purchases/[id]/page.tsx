import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, CreditCard, Download, FileArchive, Mail, ReceiptText, ShieldCheck, User } from "lucide-react";

import { PurchaseStatusBadge } from "@/components/dashboard/buyer/purchase-status-badge";
import { requireServerRole } from "@/lib/auth-session";
import { getBuyerPurchaseDetail, type BuyerPurchaseDetail } from "@/lib/buyer/purchases";

type PurchaseDetailPageProps = {
  params: Promise<{ id: string }>;
};

function formatMoney(amount: number | null, currency: string): string {
  if (amount === null) {
    return "N/A";
  }
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

function formatDateTime(value: string | null): string {
  if (!value) {
    return "N/A";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function capitalize(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : "N/A";
}

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-border py-3 first:pt-0 last:border-0 last:pb-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="max-w-[60%] break-words text-right text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}

function SectionCard({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
        {icon}
        {title}
      </h3>
      <dl className="mt-4">{children}</dl>
    </section>
  );
}

function PartyCard({ label, name, email }: { label: string; name: string; email: string }) {
  return (
    <div className="rounded-xl border border-border bg-background/40 p-4">
      <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">{label}</p>
      <p className="mt-2 flex items-center gap-2 text-sm font-medium text-foreground">
        <User className="size-4 shrink-0 text-primary" aria-hidden="true" />
        {name}
      </p>
      <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
        <Mail className="size-4 shrink-0" aria-hidden="true" />
        <span className="break-all">{email}</span>
      </p>
    </div>
  );
}

function PurchaseContent({ purchase }: { purchase: BuyerPurchaseDetail }) {
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <Link
          href="/dashboard/buyer/purchases"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to My Purchases
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart buyer dashboard</p>
          <PurchaseStatusBadge status={purchase.status} />
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Order Details</h2>
        <p className="text-sm text-muted-foreground">
          Order <span className="font-mono text-foreground">{purchase.orderId}</span> · placed{" "}
          {formatDateTime(purchase.purchaseDate)}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <SectionCard title="Order Information" icon={<ReceiptText className="size-5 text-primary" aria-hidden="true" />}>
            <InfoRow label="Order ID" value={<span className="font-mono">{purchase.orderId}</span>} />
            <InfoRow label="Subtotal" value={formatMoney(purchase.subtotal, purchase.currency)} />
            <InfoRow
              label="Discount"
              value={
                purchase.discount !== null && purchase.discount > 0
                  ? `-${formatMoney(purchase.discount, purchase.currency)}`
                  : "No discount"
              }
            />
            <InfoRow label="Total Paid" value={formatMoney(purchase.totalPaid, purchase.currency)} />
            <InfoRow label="Purchase Date" value={formatDateTime(purchase.purchaseDate)} />
          </SectionCard>

          <SectionCard
            title="Transaction Information"
            icon={<ShieldCheck className="size-5 text-primary" aria-hidden="true" />}
          >
            <InfoRow label="Gateway" value={capitalize(purchase.gateway)} />
            <InfoRow label="Transaction ID" value={<span className="font-mono text-xs">{purchase.transactionId}</span>} />
            <InfoRow label="Validation ID" value={<span className="font-mono text-xs">{purchase.validationId}</span>} />
            <InfoRow label="Payment Method" value={capitalize(purchase.paymentMethod)} />
            <InfoRow label="Payment Amount" value={formatMoney(purchase.totalPaid, purchase.currency)} />
            <InfoRow label="Validated At" value={formatDateTime(purchase.validatedAt)} />
          </SectionCard>

          <SectionCard title="Purchased Products" icon={<FileArchive className="size-5 text-primary" aria-hidden="true" />}>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background/40 p-4">
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{purchase.product.name}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2 py-0.5 font-medium uppercase">
                    {purchase.product.fileType}
                  </span>
                  {purchase.product.fileName ? <span className="truncate">{purchase.product.fileName}</span> : null}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-semibold text-foreground">{formatMoney(purchase.product.price, purchase.currency)}</p>
                <div className="mt-1 flex items-center justify-end gap-3">
                  {purchase.product.id ? (
                    <Link
                      href={`/products/${encodeURIComponent(purchase.product.id)}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                    >
                      View product <ArrowRight className="size-3" aria-hidden="true" />
                    </Link>
                  ) : null}
                  {purchase.status === "paid" && purchase.product.id ? (
                    <a
                      href={`/api/downloads/${encodeURIComponent(purchase.product.id)}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Download <Download className="size-3" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </SectionCard>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <CreditCard className="size-5 text-primary" aria-hidden="true" />
              Payment Status
            </h3>
            <div className="mt-4 space-y-4">
              {purchase.timeline.length === 0 ? (
                <p className="text-sm text-muted-foreground">No status history is available for this order.</p>
              ) : (
                purchase.timeline.map((entry, index) => (
                  <div key={`${entry.label}-${index}`} className="flex gap-3">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-border bg-secondary text-muted-foreground">
                      {entry.at === purchase.validatedAt ? (
                        <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
                      ) : (
                        <Clock3 className="size-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{entry.label}</p>
                      <p className="text-xs text-muted-foreground">
                        <span className="capitalize">{entry.status}</span> · {formatDateTime(entry.at)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-card p-6">
            <h3 className="text-lg font-semibold text-foreground">People</h3>
            <PartyCard label="Purchaser" name={purchase.buyer.name} email={purchase.buyer.email} />
            <PartyCard label="Seller" name={purchase.seller.name} email={purchase.seller.email} />
          </section>
        </aside>
      </div>
    </div>
  );
}

export default async function BuyerPurchaseDetailPage({ params }: PurchaseDetailPageProps) {
  const { id } = await params;
  const { session } = await requireServerRole(["buyer"], "/dashboard/buyer/purchases");
  const { purchase, error } = await getBuyerPurchaseDetail(
    { id: session.user.id, email: session.user.email ?? null },
    id
  );

  if (error) {
    return (
      <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
        <h3 className="text-xl font-semibold text-foreground">Order couldn&apos;t be loaded</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
        <Link
          href="/dashboard/buyer/purchases"
          className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Back to My Purchases
        </Link>
      </div>
    );
  }

  if (!purchase) {
    notFound();
  }

  return <PurchaseContent purchase={purchase} />;
}
