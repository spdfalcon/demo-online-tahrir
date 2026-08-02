import { cn } from "@/lib/utils/cn";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  trend,
  accent = "teal",
}: {
  title: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  trend?: { label: string; positive?: boolean };
  accent?: "teal" | "blue" | "amber" | "rose" | "slate";
}) {
  const accents = {
    teal: "bg-teal-50 text-teal-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
    slate: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <p className="text-sm text-slate-500">{title}</p>
          <p className="truncate text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
          {(hint || trend) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {trend && (
                <span
                  className={cn(
                    "font-medium",
                    trend.positive === false ? "text-rose-600" : "text-emerald-600",
                  )}
                >
                  {trend.label}
                </span>
              )}
              {hint && <span className="text-slate-500">{hint}</span>}
            </div>
          )}
        </div>
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            accents[accent],
          )}
        >
          <Icon className="size-5" strokeWidth={1.75} />
        </div>
      </div>
    </div>
  );
}
