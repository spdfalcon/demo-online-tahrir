"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TicketPercent } from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import {
  BarChartCard,
  LineChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildCouponsAnalyticsPayload } from "@/lib/analytics/build-coupons-report";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import { getLocationName } from "@/lib/data/locations";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

export function CouponsAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const [sourceTab, setSourceTab] = useState<"site" | "branch">("site");
  const data = useMemo(() => buildCouponsAnalyticsPayload(filter), [filter]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · کوپن‌ها"
        description="کوپن سایت + تخفیف شعبه‌ای — استفاده چندکاناله"
        actions={
          <>
            <HeaderButton href="/analytics/ops/coupons" variant="secondary">
              عملیات کوپن
            </HeaderButton>
            <HeaderButton href="/discount" variant="secondary">
              تخفیفات ERP
            </HeaderButton>
            <HeaderButton href="/analytics/reports/profit-loss" variant="secondary">
              اثر روی سود
            </HeaderButton>
          </>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={onFilterChange}
        title="فیلتر کوپن‌ها"
      />

      {data.empty ? (
        <EmptyState title="کوپنی نیست" description="فیلتر را عوض کنید." />
      ) : (
        <>
          <SectionPanel
            title="شاخص‌های کوپن"
            description="فعال، استفاده، مبلغ تخفیف و تخفیف شعبه‌ای"
            icon={TicketPercent}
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
                  accent={kpi.accent ?? "violet"}
                  icon={TicketPercent}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel
            title="نمودارها"
            description="روند ایجاد/استفاده، نوع تخفیف و پرکاربردترین‌ها"
            icon={TicketPercent}
          >
            <div className="space-y-3">
              <LineChartCard
                title="ایجاد و استفاده روزانه"
                data={data.dailyTrend}
                money={false}
                series={[
                  { key: "used", name: "استفاده", color: "#0f766e" },
                  { key: "created", name: "ایجاد", color: "#2563eb" },
                ]}
              />
              <div className="grid gap-3 lg:grid-cols-3">
                <PieChartCard title="نوع تخفیف" data={data.typeMix} />
                <PieChartCard
                  title="استفاده به‌تفکیک کانال"
                  data={data.channelUsage}
                />
                <BarChartCard
                  title="پرکاربردترین کوپن‌ها"
                  data={data.topCoupons}
                  money={false}
                  layout="vertical"
                  bars={[{ key: "value", name: "استفاده", color: "#7c3aed" }]}
                />
              </div>
            </div>
          </SectionPanel>

          <SectionPanel
            title="لیست کوپن و تخفیف"
            description="دو منبع: کوپن سایت و تخفیف شعبه‌ای ERP"
            icon={TicketPercent}
          >
            <div className="mb-3 flex gap-1 rounded-xl border border-slate-200 bg-white p-1">
              {(
                [
                  { id: "site" as const, label: "کوپن سایت" },
                  { id: "branch" as const, label: "تخفیف شعبه‌ای" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSourceTab(t.id)}
                  className={
                    sourceTab === t.id
                      ? "h-8 flex-1 rounded-lg bg-teal-700 text-xs font-medium text-white"
                      : "h-8 flex-1 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50"
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>

            {sourceTab === "site" ? (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-right font-medium">کد</th>
                      <th className="px-3 py-2 text-right font-medium">نوع</th>
                      <th className="px-3 py-2 text-right font-medium">مقدار</th>
                      <th className="px-3 py-2 text-right font-medium">استفاده</th>
                      <th className="px-3 py-2 text-right font-medium">حداکثر</th>
                      <th className="px-3 py-2 text-right font-medium">اعتبار</th>
                      <th className="px-3 py-2 text-right font-medium">فعال</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.siteCoupons.map((c) => (
                      <tr key={c.id}>
                        <td className="px-3 py-2.5 font-mono text-xs">{c.code}</td>
                        <td className="px-3 py-2.5 text-xs">
                          {c.type === "percent" ? "درصدی" : "مبلغی"}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums">
                          {c.type === "percent"
                            ? `${formatNumber(c.value)}٪`
                            : formatMoney(c.value, false)}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums">
                          {formatNumber(c.usedCount)}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums">
                          {formatNumber(c.maxUses)}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-slate-600">
                          {formatJalaliShort(c.startsAt)} –{" "}
                          {formatJalaliShort(c.endsAt)}
                        </td>
                        <td className="px-3 py-2.5 text-xs">
                          {c.active ? (
                            <span className="text-teal-700">بله</span>
                          ) : (
                            <span className="text-slate-400">خیر</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-right font-medium">کد</th>
                      <th className="px-3 py-2 text-right font-medium">نام</th>
                      <th className="px-3 py-2 text-right font-medium">کانال</th>
                      <th className="px-3 py-2 text-right font-medium">شعبه</th>
                      <th className="px-3 py-2 text-right font-medium">مقدار</th>
                      <th className="px-3 py-2 text-right font-medium">استفاده</th>
                      <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.branchDiscounts.map((d) => (
                      <tr key={d.id}>
                        <td className="px-3 py-2.5 font-mono text-xs">{d.code}</td>
                        <td className="px-3 py-2.5 font-medium">{d.name}</td>
                        <td className="px-3 py-2.5">
                          {d.channel === "all" ? (
                            "همه"
                          ) : (
                            <ChannelBadge channel={d.channel} />
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          {d.locationId === "all"
                            ? "همه"
                            : getLocationName(d.locationId)}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums">
                          {d.type === "percent"
                            ? `${formatNumber(d.value)}٪`
                            : formatMoney(d.value, false)}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums">
                          {formatNumber(d.usedCount)} /{" "}
                          {formatNumber(d.usageLimit)}
                        </td>
                        <td className="px-3 py-2.5 text-xs">{d.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="border-t border-slate-100 px-3 py-2 text-xs text-slate-500">
                  منبع:{" "}
                  <Link href="/discount" className="text-teal-700 hover:underline">
                    /discount
                  </Link>
                </p>
              </div>
            )}
          </SectionPanel>
        </>
      )}
    </div>
  );
}
