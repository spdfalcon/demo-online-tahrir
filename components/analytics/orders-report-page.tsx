"use client";

import { useMemo, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import {
  AreaChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildOrdersAnalyticsPayload } from "@/lib/analytics/build-orders-report";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const paymentLabels: Record<string, string> = {
  paid: "پرداخت‌شده",
  partial: "جزئی",
  credit: "نسیه",
  pending: "در انتظار",
};

export function OrdersAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const data = useMemo(() => buildOrdersAnalyticsPayload(filter), [filter]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return data.rows;
    return data.rows.filter(
      (r) =>
        r.code.includes(q) ||
        r.customer.includes(q) ||
        r.mobile.includes(q) ||
        r.slaLabel.includes(q),
    );
  }, [data.rows, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = filtered.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize,
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · سفارشات"
        description="وضعیت، SLA و نرخ معلق — مکمل فروش تحلیلی (نه تکرار KPI فروش)"
        actions={
          <>
            <HeaderButton href="/analytics/ops/sales" variant="secondary">
              عملیات فروش
            </HeaderButton>
            <HeaderButton href="/analytics/reports/sales" variant="secondary">
              فروش تحلیلی
            </HeaderButton>
            <HeaderButton href="/pos" variant="secondary">
              صندوق
            </HeaderButton>
          </>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={(next) => {
          setPage(0);
          onFilterChange(next);
        }}
        title="فیلتر سفارشات"
      />

      {data.empty ? (
        <EmptyState title="سفارشی نیست" description="فیلتر را عوض کنید." />
      ) : (
        <>
          <SectionPanel
            title="شاخص‌های سفارش"
            description="تعداد، درآمد، معلق ارسال و SLA"
            icon={ShoppingBag}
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
                  icon={ShoppingBag}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel
            title="نمودارها"
            description="روند روزانه و تفکیک وضعیت / SLA"
            icon={ShoppingBag}
          >
            <div className="space-y-3">
              <AreaChartCard
                title="روند روزانه (تعداد و درآمد)"
                data={data.dailyTrend}
                series={[
                  { key: "revenue", name: "درآمد", color: "#0f766e" },
                  { key: "count", name: "تعداد", color: "#2563eb" },
                ]}
              />
              <div className="grid gap-3 lg:grid-cols-2">
                <PieChartCard title="تفکیک وضعیت" data={data.statusMix} />
                <PieChartCard
                  title="SLA (آنلاین + تحویل فوری حضوری)"
                  data={data.slaMix}
                />
              </div>
            </div>
          </SectionPanel>

          <SectionPanel
            title="سفارشات اخیر"
            description="آنلاین و حضوری در یک جدول با بج کانال"
            icon={ShoppingBag}
          >
            <div className="mb-3">
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="جستجو…"
                className="h-9 w-full max-w-sm rounded-lg border border-slate-200 px-3 text-sm"
              />
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">کد</th>
                    <th className="px-3 py-2 text-right font-medium">مشتری</th>
                    <th className="px-3 py-2 text-right font-medium">کانال</th>
                    <th className="px-3 py-2 text-right font-medium">شعبه</th>
                    <th className="px-3 py-2 text-right font-medium">پرداخت</th>
                    <th className="px-3 py-2 text-right font-medium">SLA</th>
                    <th className="px-3 py-2 text-right font-medium">مبلغ</th>
                    <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pageRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5 font-mono text-xs">{row.code}</td>
                      <td className="px-3 py-2.5">
                        <p className="font-medium">{row.customer}</p>
                        <p className="text-[11px] text-slate-500" dir="ltr">
                          {row.mobile}
                        </p>
                      </td>
                      <td className="px-3 py-2.5">
                        <ChannelBadge channel={row.channel} />
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {row.locationName}
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {paymentLabels[row.paymentStatus]}
                      </td>
                      <td className="px-3 py-2.5 text-xs">{row.slaLabel}</td>
                      <td className="px-3 py-2.5 tabular-nums font-medium">
                        {formatMoney(row.amount, false)}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {formatJalaliShort(row.date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex justify-between text-xs text-slate-500">
              <span>
                صفحه {formatNumber(safePage + 1)} از {formatNumber(pageCount)}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={safePage <= 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-3 disabled:opacity-40"
                >
                  قبلی
                </button>
                <button
                  type="button"
                  disabled={safePage >= pageCount - 1}
                  onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-3 disabled:opacity-40"
                >
                  بعدی
                </button>
              </div>
            </div>
          </SectionPanel>
        </>
      )}
    </div>
  );
}
