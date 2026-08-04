"use client";

import { useMemo } from "react";
import { Heart } from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import { OnlineOnlyBadge } from "@/components/analytics/online-only-badge";
import {
  BarChartCard,
  LineChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildWishlistAnalyticsPayload } from "@/lib/analytics/build-commerce-reports";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import {
  formatJalaliShort,
  formatNumber,
} from "@/lib/utils/format";

export function WishlistAnalyticsReportPage() {
  const { filter, onFilterChange, lockChannel } = useSyncedAnalyticsFilter({
    lockChannel: "online",
  });
  const data = useMemo(() => buildWishlistAnalyticsPayload(filter), [filter]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · علاقه‌مندی‌ها"
        description="لیست‌ها، آیتم‌ها و محصولات داغ — فقط فروشگاه آنلاین"
        actions={
          <>
            <OnlineOnlyBadge />
            <HeaderButton href="/analytics/ops/wishlist" variant="secondary">
              عملیات علاقه‌مندی
            </HeaderButton>
          </>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={onFilterChange}
        title="فیلتر علاقه‌مندی‌ها"
        description="کانال روی آنلاین قفل است"
        lockChannel={lockChannel ?? "online"}
        showLocation={false}
        showDateBasis={false}
      />

      {data.empty ? (
        <EmptyState title="آیتمی در بازه نیست" description="بازه را گسترش دهید." />
      ) : (
        <>
          <SectionPanel title="شاخص‌ها" icon={Heart}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {data.kpis.map((kpi) => (
                <AnalyticsKpiCard
                  key={kpi.id}
                  title={kpi.title}
                  value={formatNumber(kpi.value)}
                  hint={kpi.hint}
                  accent={kpi.accent ?? "rose"}
                  icon={Heart}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel title="نمودارها" icon={Heart}>
            <div className="grid gap-3 lg:grid-cols-2">
              <LineChartCard
                title="روند افزودن روزانه"
                data={data.dailyTrend}
                money={false}
                series={[{ key: "count", name: "آیتم", color: "#e11d48" }]}
              />
              <BarChartCard
                title="پرتکرار در علاقه‌مندی"
                data={data.topProducts}
                money={false}
                layout="vertical"
                bars={[{ key: "value", name: "تعداد", color: "#e11d48" }]}
              />
            </div>
          </SectionPanel>

          <SectionPanel title="آیتم‌های اخیر" icon={Heart}>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">محصول</th>
                    <th className="px-3 py-2 text-right font-medium">SKU</th>
                    <th className="px-3 py-2 text-right font-medium">کاربر</th>
                    <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2.5 font-medium">
                        {item.productName}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs">{item.sku}</td>
                      <td className="px-3 py-2.5">
                        <p>{item.userName}</p>
                        <p className="text-[11px] text-slate-500" dir="ltr">
                          {item.mobile}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {formatJalaliShort(item.addedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionPanel>

          <SectionPanel title="لیست‌های کاربران" icon={Heart}>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">کاربر</th>
                    <th className="px-3 py-2 text-right font-medium">آیتم</th>
                    <th className="px-3 py-2 text-right font-medium">به‌روزرسانی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.lists.map((list) => (
                    <tr key={list.id}>
                      <td className="px-3 py-2.5">
                        <p className="font-medium">{list.userName}</p>
                        <p className="text-[11px] text-slate-500" dir="ltr">
                          {list.mobile}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(list.itemCount)}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {formatJalaliShort(list.updatedAt)}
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
