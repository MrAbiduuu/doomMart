"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface ChartPoint {
  label: string;
  value: number;
}

const tickStyle = { fill: "var(--muted-foreground)", fontSize: 12 };

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const compactMoneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

function formatMonth(month: string): string {
  if (/^\d{4}-\d{2}$/.test(month)) {
    const [year, monthNumber] = month.split("-").map(Number);
    return new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleDateString("en-US", { month: "short" });
  }
  return month;
}

export function AdminBarChart({
  data,
  color,
  valueFormat = "number",
  emptyMessage,
}: {
  data: ChartPoint[];
  color: string;
  valueFormat?: "number" | "money" | "compact-money";
  emptyMessage: string;
}) {
  const formatValue = (value: number): string => {
    if (valueFormat === "money") {
      return moneyFormatter.format(value);
    }
    if (valueFormat === "compact-money") {
      return compactMoneyFormatter.format(value);
    }
    return String(value);
  };
  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-border bg-background/40 px-6 text-center">
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="label"
            tickFormatter={formatMonth}
            tick={tickStyle}
            tickLine={false}
            axisLine={{ stroke: "var(--border)" }}
          />
          <YAxis
            allowDecimals={false}
            tickFormatter={(value: number) => formatValue(value)}
            tick={tickStyle}
            tickLine={false}
            axisLine={false}
            width={64}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)", opacity: 0.35 }}
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) {
                return null;
              }
              const point = payload[0]?.payload as ChartPoint | undefined;
              if (!point) {
                return null;
              }
              return (
                <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
                  <p className="font-semibold text-foreground">{point.label}</p>
                  <p className="mt-1 text-muted-foreground">
                    {formatValue(point.value)}
                  </p>
                </div>
              );
            }}
          />
          <Bar dataKey="value" name="Value" fill={color} radius={[6, 6, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const PIE_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--primary)", "var(--accent)", "var(--secondary)"];

export function AdminCategoryPieChart({ data }: { data: Array<{ category: string; count: number }> }) {
  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-border bg-background/40 px-6 text-center">
        <p className="text-sm text-muted-foreground">No product categories yet.</p>
      </div>
    );
  }

  const total = data.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px] sm:items-center">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="count" nameKey="category" innerRadius={48} outerRadius={80} paddingAngle={2}>
              {data.map((entry, index) => (
                <Cell key={entry.category} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="var(--card)" />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) {
                  return null;
                }
                const entry = payload[0]?.payload as { category?: string; count?: number } | undefined;
                if (!entry?.category) {
                  return null;
                }
                return (
                  <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
                    <p className="font-semibold text-foreground">{entry.category}</p>
                    <p className="mt-1 text-muted-foreground">{entry.count ?? 0} products</p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="space-y-1.5">
        {data.slice(0, 6).map((entry, index) => (
          <li key={entry.category} className="flex items-center gap-2 text-xs">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
            />
            <span className="truncate text-muted-foreground">{entry.category}</span>
            <span className="ml-auto font-medium text-foreground">
              {total > 0 ? Math.round((entry.count / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
