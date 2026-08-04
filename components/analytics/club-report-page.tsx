"use client";

import { useMemo, useState } from "react";
import {
  Award,
  Coins,
  Store,
  Users,
} from "lucide-react";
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
import { buildClubAnalyticsPayload } from "@/lib/analytics/build-club-report";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import {
  pointSourceLabels,
} from "@/lib/data/analytics/club-members";
import { getLocationName } from "@/lib/data/locations";
import {
  formatJalaliShort,
  formatNumber,
} from "@/lib/utils/format";

export function ClubAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 8;

  const data = useMemo(() => buildClubAnalyticsPayload(filter), [filter]);

  const filteredEvents = useMemo(() => {
    const q = query.trim();
    if (!q) return data.events;
    return data.events.filter(
      (e) =>
        e.customerName.includes(q) ||
        e.mobile.includes(q) ||
        e.note.includes(q) ||
        (e.orderRef?.includes(q) ?? false),
    );
  }, [data.events, query]);

  const pageCount = Math.max(1, Math.ceil(filteredEvents.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = filteredEvents.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize,
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · باشگاه مشتریان"
        description="امتیاز، سطح عضویت و منبع آنلاین / صندوق — چندکاناله"
        actions={
          <>
            <HeaderButton href="/analytics/ops/club" variant="secondary">
              عملیات باشگاه
            </HeaderButton>
            <HeaderButton href="/analytics/reports/customers" variant="secondary">
              مشتریان RFM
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
        title="فیلتر گزارش باشگاه"
        description="فیلتر شعبه روی امتیازهای صادرشده از صندوق POS اثر می‌گذارد (مثلاً ونک)"
      />

      {data.empty ? (
        <EmptyState
          title="تراکنشی با این فیلتر نیست"
          description="شعبه یا کانال را عوض کنید — برای دموی ونک، شعبه ونک را انتخاب کنید."
        />
      ) : (
        <>
          <SectionPanel
            title="شاخص‌های باشگاه"
            description="اعضا، امتیاز صادر/مصرف و سهم صندوق"
            icon={Award}
          >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
              {data.kpis.map((kpi) => (
                <AnalyticsKpiCard
                  key={kpi.id}
                  title={kpi.title}
                  value={formatNumber(kpi.value)}
                  hint={kpi.hint}
                  accent={kpi.accent ?? "violet"}
                  icon={Award}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel
            title="نمودارها"
            description="روند امتیاز، توزیع سطح و منبع امتیاز (آنلاین / POS / کمپین)"
            icon={Coins}
          >
            <div className="space-y-3">
              <LineChartCard
                title="روند روزانه کسب و مصرف امتیاز"
                data={data.dailyTrend}
                money={false}
                series={[
                  { key: "earn", name: "کسب", color: "#0f766e" },
                  { key: "redeem", name: "مصرف", color: "#e11d48" },
                ]}
              />
              <div className="grid gap-3 lg:grid-cols-3">
                <PieChartCard
                  title="توزیع سطح عضویت"
                  data={data.levelDistribution}
                />
                <PieChartCard
                  title="انواع امتیاز کسب‌شده"
                  data={data.sourceMix}
                />
                <PieChartCard
                  title="امتیاز به‌تفکیک کانال"
                  description="افزونه چندکاناله دمو"
                  data={data.channelMix}
                />
              </div>
            </div>
          </SectionPanel>

          <SectionPanel
            title="تراکنش‌های امتیاز"
            description="آخرین رویدادها در بازه — شامل خرید صندوق شعب"
            icon={Store}
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="جستجوی مشتری، موبایل، فاکتور…"
                className="h-9 min-w-[220px] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              />
              <span className="text-xs text-slate-500">
                {formatNumber(filteredEvents.length)} تراکنش
              </span>
            </div>

            {filteredEvents.length === 0 ? (
              <EmptyState title="موردی نیست" description="عبارت جستجو را عوض کنید." />
            ) : (
              <>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                        <th className="px-3 py-2 text-right font-medium">مشتری</th>
                        <th className="px-3 py-2 text-right font-medium">منبع</th>
                        <th className="px-3 py-2 text-right font-medium">کانال</th>
                        <th className="px-3 py-2 text-right font-medium">شعبه</th>
                        <th className="px-3 py-2 text-right font-medium">امتیاز</th>
                        <th className="px-3 py-2 text-right font-medium">موجودی بعد</th>
                        <th className="px-3 py-2 text-right font-medium">سفارش</th>
                        <th className="px-3 py-2 text-right font-medium">شرح</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pageRows.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50/80">
                          <td className="px-3 py-2.5 text-slate-600">
                            {formatJalaliShort(row.date)}
                          </td>
                          <td className="px-3 py-2.5">
                            <p className="font-medium text-slate-800">{row.customerName}</p>
                            <p className="text-[11px] text-slate-500" dir="ltr">
                              {row.mobile}
                            </p>
                          </td>
                          <td className="px-3 py-2.5 text-xs">
                            {pointSourceLabels[row.source]}
                          </td>
                          <td className="px-3 py-2.5">
                            <ChannelBadge channel={row.channel} />
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {getLocationName(row.locationId)}
                          </td>
                          <td
                            className={
                              row.points >= 0
                                ? "px-3 py-2.5 tabular-nums font-medium text-teal-700"
                                : "px-3 py-2.5 tabular-nums font-medium text-rose-600"
                            }
                          >
                            {row.points > 0 ? "+" : ""}
                            {formatNumber(row.points)}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums">
                            {formatNumber(row.balanceAfter)}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-slate-600">
                            {row.orderRef ?? "—"}
                          </td>
                          <td className="max-w-[200px] truncate px-3 py-2.5 text-xs text-slate-500">
                            {row.note}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-xs text-slate-500">
                    صفحه {formatNumber(safePage + 1)} از {formatNumber(pageCount)}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 0}
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs disabled:opacity-40"
                    >
                      قبلی
                    </button>
                    <button
                      type="button"
                      disabled={safePage >= pageCount - 1}
                      onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                      className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs disabled:opacity-40"
                    >
                      بعدی
                    </button>
                  </div>
                </div>
              </>
            )}
          </SectionPanel>

          <SectionPanel
            title="برترین اعضا"
            description="بیشترین امتیاز قابل استفاده"
            icon={Users}
          >
            <div className="mb-3">
              <BarChartCard
                title="۱۰ عضو برتر"
                data={data.topMembers.map((m) => ({
                  name: m.name.length > 14 ? `${m.name.slice(0, 12)}…` : m.name,
                  value: m.pointsAvailable,
                }))}
                layout="vertical"
                money={false}
                bars={[{ key: "value", name: "امتیاز", color: "#7c3aed" }]}
              />
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">کد</th>
                    <th className="px-3 py-2 text-right font-medium">مشتری</th>
                    <th className="px-3 py-2 text-right font-medium">سطح</th>
                    <th className="px-3 py-2 text-right font-medium">قابل استفاده</th>
                    <th className="px-3 py-2 text-right font-medium">مجموع</th>
                    <th className="px-3 py-2 text-right font-medium">عضویت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.topMembers.map((m) => (
                    <tr key={m.code}>
                      <td className="px-3 py-2.5 font-mono text-xs">{m.code}</td>
                      <td className="px-3 py-2.5 font-medium">{m.name}</td>
                      <td className="px-3 py-2.5">
                        <span
                          className="inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium text-white"
                          style={{ background: m.levelColor }}
                        >
                          {m.levelLabel}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(m.pointsAvailable)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-slate-600">
                        {formatNumber(m.pointsLifetime)}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {formatJalaliShort(m.joinedAt)}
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
