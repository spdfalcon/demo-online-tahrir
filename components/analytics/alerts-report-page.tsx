"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import {
  BarChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildAlertsAnalyticsPayload } from "@/lib/analytics/build-site-support-reports";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import { getLocationName } from "@/lib/data/locations";
import {
  formatJalaliShort,
  formatNumber,
} from "@/lib/utils/format";

export function AlertsAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const data = useMemo(() => buildAlertsAnalyticsPayload(filter), [filter]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · اطلاع‌رسانی"
        description="هشدار موجودی شعبه‌ای و مشترکین خبرنامه"
        actions={
          <>
            <HeaderButton href="/analytics/ops/warehouse" variant="secondary">
              موجودی کم
            </HeaderButton>
            <HeaderButton href="/analytics/ops/alerts" variant="secondary">
              عملیات اطلاع‌رسانی
            </HeaderButton>
          </>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={onFilterChange}
        title="فیلتر اطلاع‌رسانی"
        description="هشدارها بر اساس شعبه فیلتر می‌شوند"
        showDateBasis={false}
      />

      {data.empty ? (
        <EmptyState
          title="هشدار یا مشترکی در بازه نیست"
          description="بازه یا شعبه را تغییر دهید."
        />
      ) : (
        <>
          <SectionPanel title="شاخص‌ها" icon={Bell}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {data.kpis.map((kpi) => (
                <AnalyticsKpiCard
                  key={kpi.id}
                  title={kpi.title}
                  value={formatNumber(kpi.value)}
                  hint={kpi.hint}
                  accent={kpi.accent ?? "rose"}
                  icon={Bell}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel title="نمودارها" icon={Bell}>
            <div className="grid gap-3 lg:grid-cols-2">
              <PieChartCard title="منبع خبرنامه" data={data.sourceMix} />
              <BarChartCard
                title="هشدار موجودی per شعبه"
                data={data.locationMix.map((m) => ({
                  name: m.name,
                  value: m.value,
                }))}
                money={false}
                layout="vertical"
                bars={[{ key: "value", name: "هشدار", color: "#e11d48" }]}
              />
            </div>
          </SectionPanel>

          <SectionPanel
            title="هشدار موجودی شعبه‌ای"
            description="آستانه کمبود — لینک به عملیات انبار"
            icon={Bell}
          >
            {data.stockAlerts.length === 0 ? (
              <EmptyState
                title="هشدار موجودی نیست"
                description="در این بازه/شعبه موردی ثبت نشده."
                className="py-8"
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-right font-medium">
                        کالا
                      </th>
                      <th className="px-3 py-2 text-right font-medium">SKU</th>
                      <th className="px-3 py-2 text-right font-medium">
                        شعبه
                      </th>
                      <th className="px-3 py-2 text-right font-medium">موجودی</th>
                      <th className="px-3 py-2 text-right font-medium">
                        آستانه
                      </th>
                      <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.stockAlerts.map((a) => (
                      <tr key={a.id}>
                        <td className="px-3 py-2.5 font-medium">
                          {a.productName}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-xs" dir="ltr">
                          {a.sku}
                        </td>
                        <td className="px-3 py-2.5">
                          {getLocationName(a.locationId)}
                        </td>
                        <td
                          className={`px-3 py-2.5 tabular-nums ${
                            a.qty <= 5 ? "font-semibold text-rose-700" : ""
                          }`}
                        >
                          {formatNumber(a.qty)}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums">
                          {formatNumber(a.threshold)}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          {formatJalaliShort(a.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-2 text-xs text-slate-500">
              برای تعدیل موجودی به{" "}
              <Link
                href="/analytics/ops/warehouse"
                className="text-teal-700 underline"
              >
                عملیات انبار
              </Link>{" "}
              بروید.
            </p>
          </SectionPanel>

          <SectionPanel title="مشترکین خبرنامه" icon={Bell}>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">ایمیل</th>
                    <th className="px-3 py-2 text-right font-medium">منبع</th>
                    <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                    <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.newsletter.map((n) => (
                    <tr key={n.id}>
                      <td className="px-3 py-2.5" dir="ltr">
                        {n.email}
                      </td>
                      <td className="px-3 py-2.5 text-xs">{n.source}</td>
                      <td className="px-3 py-2.5 text-xs">
                        {n.status === "active" ? "فعال" : "لغو"}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {formatJalaliShort(n.subscribedAt)}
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
