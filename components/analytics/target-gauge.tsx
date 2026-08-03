import { formatMoney, formatNumber, toPersianDigits } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { TargetGauge } from "@/lib/data/analytics/sales-targets";

export function TargetGaugeCard({ gauge }: { gauge: TargetGauge }) {
  const pct = Math.min(100, gauge.percent);
  const over = gauge.percent > 100;

  return (
    <div className="flex flex-col items-center rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div
        className="relative size-28 rounded-full"
        style={{
          background: `conic-gradient(${gauge.color} ${pct * 3.6}deg, #e2e8f0 0deg)`,
        }}
      >
        <div className="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-white">
          <span
            className={cn(
              "text-xl font-bold tabular-nums",
              over ? "text-emerald-600" : "text-slate-900",
            )}
          >
            {toPersianDigits(gauge.percent)}٪
          </span>
          <span className="text-[10px] text-slate-500">تحقق</span>
        </div>
      </div>
      <p className="mt-3 text-center text-xs font-medium text-slate-800">{gauge.label}</p>
      <p className="mt-1 text-center text-[11px] tabular-nums text-slate-500">
        {formatMoney(gauge.actual, false)}
        <span className="mx-1 text-slate-300">/</span>
        {formatNumber(Math.round(gauge.target / 1_000_000))}م
      </p>
    </div>
  );
}
