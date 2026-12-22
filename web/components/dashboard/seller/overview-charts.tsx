"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { MonthlyEarningsPoint } from "@/lib/seller/dashboard";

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

const tickStyle = { fill: "var(--muted-foreground)", fontSize: 12 };

function formatMonth(month: string): string {
  if (/^\d{4}-\d{2}$/.test(month)) {
    const [year, monthNumber] = month.split("-").map(Number);
    const date = new Date(Date.UTC(year, monthNumber - 1, 1));
    return date.toLocaleDateString("en-US", { month: "short" });
  }
  return month;
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border bg-background/40 px-6 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

export function MonthlyEarningsBarChart({ data }: { data: MonthlyEarningsPoint[] }) {
  if (data.length === 0) {
    return <EmptyChart message="No monthly earnings yet. Verified sales will appear here." />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="month"
            tickFormatter={formatMonth}
            tick={tickStyle}
            tickLine={false}
            axisLine={{ stroke: "var(--border)" }}
          />
          <YAxis
            tickFormatter={(value: number) => compactMoneyFormatter.format(value)}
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
              const point = payload[0]?.payload as MonthlyEarningsPoint | undefined;
              if (!point) {
                return null;
              }
              return (
                <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
                  <p className="font-semibold text-foreground">{point.month}</p>
                  <p className="mt-1 text-muted-foreground">Gross sales: {moneyFormatter.format(point.grossSales)}</p>
                  <p className="text-muted-foreground">Commission (10%): {moneyFormatter.format(point.platformCommission)}</p>
                  <p className="font-medium text-foreground">Net earnings: {moneyFormatter.format(point.estimatedNetEarnings)}</p>
                </div>
              );
            }}
          />
          <Bar
            dataKey="estimatedNetEarnings"
            name="Net earnings"
            fill="var(--chart-1)"
            radius={[6, 6, 0, 0]}
            maxBarSize={44}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlySalesCountBarChart({ data }: { data: MonthlyEarningsPoint[] }) {
  if (data.length === 0) {
    return <EmptyChart message="No sales yet. Monthly sales counts will appear here." />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="month"
            tickFormatter={formatMonth}
            tick={tickStyle}
            tickLine={false}
            axisLine={{ stroke: "var(--border)" }}
          />
          <YAxis
            allowDecimals={false}
            tick={tickStyle}
            tickLine={false}
            axisLine={false}
            width={40}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)", opacity: 0.35 }}
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) {
                return null;
              }
              const point = payload[0]?.payload as MonthlyEarningsPoint | undefined;
              if (!point) {
                return null;
              }
              return (
                <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
                  <p className="font-semibold text-foreground">{point.month}</p>
                  <p className="mt-1 text-muted-foreground">Items sold: {point.salesCount}</p>
                </div>
              );
            }}
          />
          <Bar dataKey="salesCount" name="Sales" fill="var(--chart-2)" radius={[6, 6, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
