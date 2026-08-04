"use client";

import { useMemo, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import { OnlineOnlyBadge } from "@/components/analytics/online-only-badge";
import {
  LineChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildCartAnalyticsPayload } from "@/lib/analytics/build-commerce-reports";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import { cartOwnerTypeLabels } from "@/lib/data/analytics/commerce-online";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

export function CartAnalyticsReportPage() {
  const { filter, onFilterChange, lockChannel } = useSyncedAnalyticsFilter({
    lockChannel: "online",
  });
  const [toast, setToast] = useState<string | null>(null);
  const data = useMemo(() => buildCartAnalyticsPayload(filter), [filter]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · سبد خرید"
        description="سبدهای فعال و رهاشده — فقط فروشگاه آنلاین"
        actions={
          <>
            <OnlineOnlyBadge />
            <HeaderButton href="/analytics/ops/cart" variant="secondary">
              عملیات سبد
            </HeaderButton>
          </>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={onFilterChange}
        title="فیلتر سبد خرید"
        description="کانال روی آنلاین قفل است — داده حضوری جعلی نمایش داده نمی‌شود"
        lockChannel={lockChannel ?? "online"}
        showLocation={false}
        showDateBasis={false}
      />

      {data.empty ? (
        <EmptyState title="سبدی در بازه نیست" description="بازه را گسترش دهید." />
      ) : (
        <>
          <SectionPanel
            title="شاخص‌های سبد خرید"
            description="فعال، رهاشده، ارزش و اقلام"
            icon={ShoppingCart}
          >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {data.kpis.map((kpi) => (
                <AnalyticsKpiCard
                  key={kpi.id}
                  title={kpi.title}
                  value={
                    kpi.format === "money"
                      ? formatMoney(kpi.value, false)
                      : formatNumber(kpi.value)
                  }
                  hint={kpi.hint}
                  accent={kpi.accent ?? "teal"}
                  icon={ShoppingCart}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel title="نمودارها" icon={ShoppingCart}>
            <div className="grid gap-3 lg:grid-cols-2">
              <LineChartCard
                title="روند روزانه"
                data={data.dailyTrend}
                money={false}
                series={[{ key: "count", name: "سبد", color: "#0f766e" }]}
              />
              <PieChartCard title="نوع مالک" data={data.ownerMix} />
            </div>
          </SectionPanel>

          <SectionPanel
            title="سبدهای اخیر"
            description="امکان تبدیل ظاهری سبد → سفارش"
            icon={ShoppingCart}
          >
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">مالک</th>
                    <th className="px-3 py-2 text-right font-medium">نوع</th>
                    <th className="px-3 py-2 text-right font-medium">آیتم</th>
                    <th className="px-3 py-2 text-right font-medium">ارزش</th>
                    <th className="px-3 py-2 text-right font-medium">عمر (ساعت)</th>
                    <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                    <th className="px-3 py-2 text-right font-medium">به‌روزرسانی</th>
                    <th className="px-3 py-2 text-right font-medium">اکشن</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.rows.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3 py-2.5">
                        <p className="font-medium">{row.ownerName}</p>
                        <p className="text-[11px] text-slate-500" dir="ltr">
                          {row.mobile}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {cartOwnerTypeLabels[row.ownerType]}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(row.itemCount)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatMoney(row.value, false)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(row.ageHours)}
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {row.abandoned ? (
                          <span className="text-rose-600">رهاشده</span>
                        ) : row.active ? (
                          <span className="text-teal-700">فعال</span>
                        ) : (
                          <span className="text-slate-400">بسته</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {formatJalaliShort(row.updatedAt)}
                      </td>
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          className="text-xs text-teal-700 hover:underline"
                          onClick={() => {
                            setToast(
                              `سبد ${row.id} به سفارش تبدیل شد (دمو)`,
                            );
                            window.setTimeout(() => setToast(null), 2000);
                          }}
                        >
                          تبدیل به سفارش
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionPanel>
        </>
      )}

      {toast && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
