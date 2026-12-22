const SUCCESS = /paid|succeed|complete|verified|settled|approved/i;
const DANGER = /fail|cancel|refund|reject|dispute/i;
const WARNING = /pending|processing|await|review|open/i;

export function AdminStatusBadge({ status }: { status: string }) {
  const label = status?.trim() || "unknown";
  const className = SUCCESS.test(label)
    ? "border-primary/30 bg-primary/10 text-primary"
    : DANGER.test(label)
      ? "border-destructive/30 bg-destructive/10 text-destructive"
      : WARNING.test(label)
        ? "border-border bg-secondary text-secondary-foreground"
        : "border-border bg-background text-muted-foreground";

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${className}`}>
      {label}
    </span>
  );
}
