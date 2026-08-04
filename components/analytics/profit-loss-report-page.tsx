"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Coins, FileText, Store } from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import {
  FunnelChartCard,
  LineChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildProfitLossAnalyticsPayload } from "@/lib/analytics/build-profit-loss-report";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export function ProfitLossAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const data = useMemo(
    () => buildProfitLossAnalyticsPayload(filter),
    [filter],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · سود و زیان"
        description="حاشیه چندکاناله و شعبه‌ای — ارتقای گزارش ERP"
        actions={
          <>
            <HeaderButton href="/reports/profit-loss" variant="secondary">
              گزارش ERP سود/زیان
            </HeaderButton>
            <HeaderButton href="/account/cash-flow" variant="secondary">
              جریان نقدی
            </HeaderButton>
            <HeaderButton href="/expenses" variant="secondary">
              هزینه‌ها
            </HeaderButton>
          </>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={onFilterChange}
        title="فیلتر سود و زیان"
      />

      {data.empty ? (
        <EmptyState title="داده‌ای نیست" description="فیلتر را عوض کنید." />
      ) : (
        <>
          <SectionPanel
            title="شاخص‌های سود"
            description="از فروش ناخالص تا سود تخمینی"
            icon={Coins}
          >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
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
                  icon={Coins}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel
            title="صورت سود و زیان"
            description="خط به خط از ناخالص تا سود خالص"
            icon={FileText}
          >
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  {data.statement.map((line) => (
                    <tr
                      key={line.key}
                      className={cn(
                        line.kind === "total" && "bg-slate-50 font-semibold",
                      )}
                    >
                      <td className="px-4 py-2.5 text-slate-700">{line.label}</td>
                      <td
                        className={cn(
                          "px-4 py-2.5 text-left tabular-nums",
                          line.amount < 0 ? "text-rose-600" : "text-slate-900",
                        )}
                        dir="ltr"
                      >
                        {formatMoney(line.amount, false)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionPanel>

          <SectionPanel
            title="نمودارها"
            description="روند سود، آبشار و ترکیب هزینه"
            icon={Coins}
          >
            <div className="space-y-3">
              <LineChartCard
                title="روند روزانه سود تخمینی"
                data={data.dailyProfit}
                money
                series={[
                  { key: "profit", name: "سود خالص", color: "#7c3aed" },
                  { key: "gross", name: "سود ناخالص", color: "#0f766e" },
                ]}
              />
              <div className="grid gap-3 lg:grid-cols-2">
                <FunnelChartCard
                  title="آبشار از فروش خالص تا سود"
                  data={data.waterfall}
                />
                <PieChartCard title="ترکیب هزینه‌ها" data={data.expenseMix} />
              </div>
            </div>
          </SectionPanel>

          <SectionPanel
            title="حاشیه کانال و شعبه"
            description="افزونه چندکاناله — مقایسه آنلاین / حضوری / عمده"
            icon={Store}
          >
            <div className="mb-4 grid gap-3 sm:grid-cols-3">
              {data.channelMargins.map((ch) => (
                <div
                  key={ch.channel}
                  className="rounded-xl border border-slate-200 border-t-[3px] bg-white p-4"
                  style={{ borderTopColor: ch.color }}
                >
                  <p className="text-xs text-slate-500">{ch.channel}</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">
                    {formatMoney(ch.gross, false)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    حاشیه {formatNumber(ch.marginPct)}٪ · درآمد{" "}
                    {formatMoney(ch.revenue, false)}
                  </p>
                </div>
              ))}
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">شعبه</th>
                    <th className="px-3 py-2 text-right font-medium">درآمد</th>
                    <th className="px-3 py-2 text-right font-medium">سود ناخالص</th>
                    <th className="px-3 py-2 text-right font-medium">هزینه</th>
                    <th className="px-3 py-2 text-right font-medium">خالص</th>
                    <th className="px-3 py-2 text-right font-medium">حاشیه٪</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.locationMargins.map((loc) => (
                    <tr key={loc.locationId}>
                      <td className="px-3 py-2.5 font-medium">{loc.name}</td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatMoney(loc.revenue, false)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatMoney(loc.gross, false)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-rose-600">
                        {formatMoney(loc.expenses, false)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums font-medium">
                        {formatMoney(loc.net, false)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(loc.marginPct)}٪
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionPanel>

          <SectionPanel
            title="اثر کوپن‌ها بر سود"
            description="تخفیف و سود تخمینی به‌تفکیک کد"
            icon={Coins}
            action={
              <Link
                href="/analytics/reports/coupons"
                className="text-xs text-teal-700 hover:underline"
              >
                گزارش کوپن‌ها
              </Link>
            }
          >
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">کد</th>
                    <th className="px-3 py-2 text-right font-medium">استفاده</th>
                    <th className="px-3 py-2 text-right font-medium">فروش ناخالص</th>
                    <th className="px-3 py-2 text-right font-medium">تخفیف</th>
                    <th className="px-3 py-2 text-right font-medium">سود تخمینی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.couponImpact.map((c) => (
                    <tr key={c.code}>
                      <td className="px-3 py-2.5 font-mono text-xs">{c.code}</td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(c.uses)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatMoney(c.gross, false)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-amber-700">
                        {formatMoney(c.discount, false)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums font-medium text-teal-700">
                        {formatMoney(c.estimatedProfit, false)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionPanel>

          <p className="text-xs text-slate-500">
            لینک دوطرفه:{" "}
            <Link href="/reports/profit-loss" className="text-teal-700 hover:underline">
              /reports/profit-loss
            </Link>
            {" · "}
            <Link href="/account/account" className="text-teal-700 hover:underline">
              خزانه
            </Link>
            {" · "}
            <Link href="/account/balance-sheet" className="text-teal-700 hover:underline">
              ترازنامه
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
