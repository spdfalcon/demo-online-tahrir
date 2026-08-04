"use client";

import { useMemo } from "react";
import { LayoutTemplate } from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import { OnlineOnlyBadge } from "@/components/analytics/online-only-badge";
import {
  BarChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildSiteAnalyticsPayload } from "@/lib/analytics/build-site-support-reports";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import { bannerKindLabels } from "@/lib/data/analytics/site-support";
import { formatNumber } from "@/lib/utils/format";

export function SiteAnalyticsReportPage() {
  const { filter, onFilterChange, lockChannel } = useSyncedAnalyticsFilter({
    lockChannel: "online",
  });
  const data = useMemo(() => buildSiteAnalyticsPayload(filter), [filter]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · تنظیمات سایت"
        description="اسلایدر، بنر و کمپین فروشگاه آنلاین"
        actions={
          <>
            <OnlineOnlyBadge />
            <HeaderButton href="/analytics/ops/site" variant="secondary">
              عملیات سایت
            </HeaderButton>
          </>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={onFilterChange}
        title="فیلتر محتوا"
        description="کانال روی آنلاین قفل است"
        lockChannel={lockChannel ?? "online"}
        showLocation={false}
        showDateBasis={false}
      />

      {data.empty ? (
        <EmptyState
          title="محتوایی در بازه نیست"
          description="بازه را گسترش دهید یا از عملیات سایت آیتم جدید بسازید."
        />
      ) : (
        <>
          <SectionPanel title="شاخص‌ها" icon={LayoutTemplate}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {data.kpis.map((kpi) => (
                <AnalyticsKpiCard
                  key={kpi.id}
                  title={kpi.title}
                  value={
                    kpi.format === "percent"
                      ? `${kpi.value}٪`
                      : formatNumber(kpi.value)
                  }
                  hint={kpi.hint}
                  accent={kpi.accent ?? "teal"}
                  icon={LayoutTemplate}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel title="ترکیب و عملکرد محتوا" icon={LayoutTemplate}>
            <div className="grid gap-3 lg:grid-cols-2">
              <PieChartCard title="نوع" data={data.kindMix} />
              <BarChartCard
                title="کلیک به تفکیک بنر"
                data={data.clickBars}
                money={false}
                layout="vertical"
                bars={[
                  { key: "clicks", name: "کلیک", color: "#0f766e" },
                  { key: "impressions", name: "نمایش", color: "#94a3b8" },
                ]}
              />
            </div>
          </SectionPanel>

          <SectionPanel
            title="بنرها و اسلایدرها"
            description="عملکرد کلیک و نمایش"
            icon={LayoutTemplate}
          >
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">عنوان</th>
                    <th className="px-3 py-2 text-right font-medium">نوع</th>
                    <th className="px-3 py-2 text-right font-medium">جایگاه</th>
                    <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                    <th className="px-3 py-2 text-right font-medium">کلیک</th>
                    <th className="px-3 py-2 text-right font-medium">نمایش</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.banners.map((b) => (
                    <tr key={b.id}>
                      <td className="px-3 py-2.5 font-medium">{b.title}</td>
                      <td className="px-3 py-2.5 text-xs">
                        {bannerKindLabels[b.kind]}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {b.placement}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={
                            b.active
                              ? "text-teal-700"
                              : "text-slate-400"
                          }
                        >
                          {b.active ? "فعال" : "غیرفعال"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(b.clicks)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(b.impressions)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionPanel>
        </>
      )}
    </div>
  );
}
