import type { MonthlyEarningsPoint } from "@/lib/seller/dashboard";

type MonthlyEarningsChartProps = {
  data: MonthlyEarningsPoint[];
};

export function MonthlyEarningsChart({ data }: MonthlyEarningsChartProps) {
  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground">No monthly earnings data yet.</p>;
  }

  const maxGross = data.reduce((max, point) => Math.max(max, point.grossSales), 0);

  return (
    <div>
      <div className="flex h-56 items-end gap-3">
        {data.map((point) => {
          const heightPercent = maxGross > 0 ? Math.max((point.grossSales / maxGross) * 100, point.grossSales > 0 ? 4 : 0) : 0;
          return (
            <div key={point.month} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-full w-full items-end justify-center">
                <div
                  className="w-full max-w-[2.5rem] rounded-t bg-primary transition-all"
                  style={{ height: `${heightPercent}%` }}
                  title={`${point.month}: ${point.grossSales.toFixed(2)} gross`}
                />
              </div>
              <span className="text-xs text-muted-foreground">{point.month}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Bars show gross sales per month. Commission (10%) and net earnings (90%) are derived from the same values.
      </p>
    </div>
  );
}
