import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const accents = {
  teal: "border-t-teal-600",
  blue: "border-t-blue-600",
  amber: "border-t-amber-500",
  rose: "border-t-rose-500",
  slate: "border-t-slate-400",
  violet: "border-t-violet-600",
} as const;

const iconWrap = {
  teal: "bg-teal-50 text-teal-700",
  blue: "bg-blue-50 text-blue-700",
  amber: "bg-amber-50 text-amber-700",
  rose: "bg-rose-50 text-rose-700",
  slate: "bg-slate-100 text-slate-700",
  violet: "bg-violet-50 text-violet-700",
} as const;

export function AnalyticsKpiCard({
  title,
  value,
  hint,
  icon: Icon,
  accent = "teal",
}: {
  title: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  accent?: keyof typeof accents;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200/80 border-t-[3px] bg-white p-4 shadow-sm",
        accents[accent],
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <p className="text-xs text-slate-500">{title}</p>
          <p className="truncate text-lg font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
          {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
        </div>
        <div
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg",
            iconWrap[accent],
          )}
        >
          <Icon className="size-4" strokeWidth={1.75} />
        </div>
      </div>
    </div>
  );
}
