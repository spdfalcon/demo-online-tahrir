"use client";

import { useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  crmFollowUpStatusLabels,
  crmFollowUpTypeLabels,
  crmFollowUps,
} from "@/lib/data/crm";
import { formatJalaliDateTime, formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

/** Demo week: 2026-08-02 (Sun) .. 2026-08-08 */
const weekDays = [
  { key: "2026-08-02", label: "یکشنبه ۲ مرداد" },
  { key: "2026-08-03", label: "دوشنبه ۳ مرداد" },
  { key: "2026-08-04", label: "سه‌شنبه ۴ مرداد" },
  { key: "2026-08-05", label: "چهارشنبه ۵ مرداد" },
  { key: "2026-08-06", label: "پنجشنبه ۶ مرداد" },
  { key: "2026-08-07", label: "جمعه ۷ مرداد" },
  { key: "2026-08-08", label: "شنبه ۸ مرداد" },
];

export function CrmCalendarPage() {
  const [selectedDay, setSelectedDay] = useState("2026-08-02");

  const byDay = useMemo(() => {
    const map: Record<string, typeof crmFollowUps> = {};
    for (const day of weekDays) map[day.key] = [];
    for (const item of crmFollowUps) {
      const day = item.dueAt.slice(0, 10);
      if (map[day]) map[day].push(item);
    }
    for (const day of weekDays) {
      map[day.key] = map[day.key].sort(
        (a, b) => +new Date(a.dueAt) - +new Date(b.dueAt),
      );
    }
    return map;
  }, []);

  const selected = byDay[selectedDay] ?? [];
  const weekCount = Object.values(byDay).reduce(
    (sum, items) => sum + items.length,
    0,
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="تقویم پیگیری"
        description="نمای هفتگی پیگیری‌های CRM آنلاین تحریر"
        actions={
          <HeaderButton href="/crm/follow-ups" variant="secondary">
            فهرست پیگیری‌ها
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="رویداد هفته"
          value={formatNumber(weekCount)}
          icon={CalendarDays}
          accent="teal"
        />
        <StatCard
          title="روز انتخاب‌شده"
          value={formatNumber(selected.length)}
          icon={CalendarDays}
          accent="blue"
        />
        <StatCard
          title="معوق در هفته"
          value={formatNumber(
            crmFollowUps.filter((item) => item.status === "overdue").length,
          )}
          icon={CalendarDays}
          accent="rose"
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-7">
        {weekDays.map((day) => {
          const count = byDay[day.key]?.length ?? 0;
          const active = selectedDay === day.key;
          return (
            <button
              key={day.key}
              type="button"
              onClick={() => setSelectedDay(day.key)}
              className={cn(
                "rounded-xl border px-3 py-3 text-right transition",
                active
                  ? "border-teal-600 bg-teal-50"
                  : "border-slate-200 bg-white hover:border-teal-300",
              )}
            >
              <p className="text-xs text-slate-500">{day.label}</p>
              <p className="mt-2 text-lg font-semibold tabular-nums text-slate-900">
                {formatNumber(count)}
              </p>
              <p className="text-[11px] text-slate-500">پیگیری</p>
            </button>
          );
        })}
      </div>

      <Panel
        title={`پیگیری‌های ${weekDays.find((d) => d.key === selectedDay)?.label ?? ""}`}
        bodyClassName="space-y-2"
      >
        {selected.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-slate-100 px-3 py-3 text-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium text-slate-800">{item.customerName}</p>
                <p className="mt-0.5 text-xs text-slate-500">{item.note}</p>
              </div>
              <Badge
                variant={
                  item.status === "overdue"
                    ? "danger"
                    : item.status === "done"
                      ? "success"
                      : "warning"
                }
              >
                {crmFollowUpStatusLabels[item.status]}
              </Badge>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {crmFollowUpTypeLabels[item.type]} · {item.owner} ·{" "}
              {formatJalaliDateTime(item.dueAt)}
            </p>
          </div>
        ))}
        {selected.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">
            برای این روز پیگیری ثبت نشده است.
          </p>
        )}
      </Panel>
    </div>
  );
}
