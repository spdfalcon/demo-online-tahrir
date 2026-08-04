"use client";

import { useMemo, useState } from "react";
import { ScrollText } from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import {
  LineChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildLogsAnalyticsPayload } from "@/lib/analytics/build-site-support-reports";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import { logSourceLabels } from "@/lib/data/analytics/site-support";
import {
  formatJalaliShort,
  formatNumber,
} from "@/lib/utils/format";

export function LogsAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const [query, setQuery] = useState("");
  const data = useMemo(() => buildLogsAnalyticsPayload(filter), [filter]);

  const rows = useMemo(() => {
    const q = query.trim();
    if (!q) return data.rows;
    return data.rows.filter(
      (r) =>
        r.action.includes(q) ||
        r.actor.includes(q) ||
        r.entity.includes(q) ||
        r.detail.includes(q),
    );
  }, [data.rows, query]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · لاگ سیستم"
        description="رویدادهای سبک ادمین، API، سیستم و شعبه"
        actions={
          <HeaderButton href="/analytics/ops/logs" variant="secondary">
            عملیات لاگ
          </HeaderButton>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={onFilterChange}
        title="فیلتر لاگ"
        description="کانال آنلاین ≈ API/ادمین؛ حضوری ≈ شعبه"
        showLocation={false}
        showDateBasis={false}
      />

      {data.empty ? (
        <EmptyState
          title="رویدادی در بازه نیست"
          description="بازه یا کانال را تغییر دهید."
        />
      ) : (
        <>
          <SectionPanel title="شاخص‌ها" icon={ScrollText}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {data.kpis.map((kpi) => (
                <AnalyticsKpiCard
                  key={kpi.id}
                  title={kpi.title}
                  value={formatNumber(kpi.value)}
                  hint={kpi.hint}
                  accent={kpi.accent ?? "slate"}
                  icon={ScrollText}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel title="نمودارها" icon={ScrollText}>
            <div className="grid gap-3 lg:grid-cols-2">
              <LineChartCard
                title="روند روزانه"
                data={data.dailyTrend}
                money={false}
                series={[{ key: "count", name: "رویداد", color: "#64748b" }]}
              />
              <PieChartCard title="منبع" data={data.sourceMix} />
            </div>
          </SectionPanel>

          <SectionPanel title="رویدادهای اخیر" icon={ScrollText}>
            <div className="mb-3">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجو عمل / بازیگر / موجودیت…"
                className="h-9 w-full max-w-md rounded-lg border border-slate-200 px-3 text-sm"
              />
            </div>
            {rows.length === 0 ? (
              <EmptyState title="موردی یافت نشد" className="py-8" />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-right font-medium">زمان</th>
                      <th className="px-3 py-2 text-right font-medium">منبع</th>
                      <th className="px-3 py-2 text-right font-medium">
                        بازیگر
                      </th>
                      <th className="px-3 py-2 text-right font-medium">عمل</th>
                      <th className="px-3 py-2 text-right font-medium">
                        موجودیت
                      </th>
                      <th className="px-3 py-2 text-right font-medium">جزئیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.slice(0, 40).map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                          {formatJalaliShort(r.at)}
                        </td>
                        <td className="px-3 py-2.5 text-xs">
                          {logSourceLabels[r.source]}
                        </td>
                        <td className="px-3 py-2.5">{r.actor}</td>
                        <td className="px-3 py-2.5 font-medium">{r.action}</td>
                        <td className="px-3 py-2.5 font-mono text-xs" dir="ltr">
                          {r.entity}
                        </td>
                        <td className="max-w-xs truncate px-3 py-2.5 text-slate-600">
                          {r.detail}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionPanel>
        </>
      )}
    </div>
  );
}
