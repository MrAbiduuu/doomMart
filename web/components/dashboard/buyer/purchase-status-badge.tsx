import type { PaymentStatusKind } from "@/lib/buyer/payment-records";

export const PURCHASE_STATUS_STYLES: Record<PaymentStatusKind, { label: string; className: string }> = {
  paid: { label: "Payment done", className: "border-primary/30 bg-primary/10 text-primary" },
  pending: { label: "Payment pending", className: "border-border bg-secondary text-secondary-foreground" },
  failed: { label: "Payment failed", className: "border-destructive/30 bg-destructive/10 text-destructive" },
  refunded: { label: "Refunded", className: "border-destructive/30 bg-destructive/10 text-destructive" },
  unknown: { label: "Unknown", className: "border-border bg-background text-muted-foreground" },
};

export function PurchaseStatusBadge({ status }: { status: PaymentStatusKind }) {
  const { label, className } = PURCHASE_STATUS_STYLES[status];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
