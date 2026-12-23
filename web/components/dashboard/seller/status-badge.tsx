const statusConfig: Record<string, { label: string; className: string }> = {
  approved: {
    label: "Approved",
    className: "border-primary/30 bg-primary/10 text-primary",
  },
  pending: {
    label: "Pending",
    className: "border-border bg-secondary text-secondary-foreground",
  },
  rejected: {
    label: "Rejected",
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
  archived: {
    label: "Archived",
    className: "border-border bg-muted text-muted-foreground",
  },
};

type StatusBadgeProps = {
  status?: string | null;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = status?.trim().toLowerCase();
  const config = normalized ? statusConfig[normalized] : undefined;
  if (!config) {
    return <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">Unknown</span>;
  }
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  );
}
