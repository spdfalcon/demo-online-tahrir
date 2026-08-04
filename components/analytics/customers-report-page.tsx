"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  PieChart,
  Route,
  Store,
  Users,
} from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import {
  BarChartCard,
  FunnelChartCard,
  LineChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildCustomersAnalyticsPayload } from "@/lib/analytics/build-customers-report";
import { RFM_SEGMENTS } from "@/lib/data/analytics/customers-rfm";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export function CustomersAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const [query, setQuery] = useState("");
  const [segmentFilter, setSegmentFilter] = useState<string>("all");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const data = useMemo(
    () => buildCustomersAnalyticsPayload(filter),
    [filter],
  );

  const filteredRows = useMemo(() => {
    const q = query.trim();
    return data.rows.filter((row) => {
      if (segmentFilter !== "all" && row.segment !== segmentFilter) return false;
      if (!q) return true;
      return (
        row.name.includes(q) ||
        row.mobile.includes(q) ||
        row.rfm.includes(q) ||
        row.segmentLabel.includes(q)
      );
    });
  }, [data.rows, query, segmentFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = filteredRows.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize,
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · مشتریان"
        description="تحلیل RFM چندکاناله — آنلاین، حضوری و عمده"
        actions={
          <>
            <HeaderButton href="/contacts?type=customer" variant="secondary">
              مخاطبین
            </HeaderButton>
            <HeaderButton href="/analytics/reports/club" variant="secondary">
              <Award className="ml-1.5 size-4" />
              باشگاه مشتریان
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
        title="فیلتر گزارش مشتریان"
      />

      {data.empty ? (
        <EmptyState
          title="مشتری‌ای با این فیلتر نیست"
          description="بازه، شعبه یا کانال را عوض کنید تا لیست RFM پر شود."
        />
      ) : (
        <>
          {/* ۱. شاخص‌های مشتریان */}
          <SectionPanel
            title="شاخص‌های مشتریان"
            description="تعداد مشتریان، سفارش‌ها، ارزش خرید و میانگین‌های RFM"
            icon={Users}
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
                  icon={Users}
                />
              ))}
            </div>
          </SectionPanel>

          {/* ۲. سفر مشتری */}
          <SectionPanel
            title="مسیر کاربر تا مشتری"
            description="سفر آنلاین (ثبت‌نام → خرید) و قیف ساده‌تر حضوری (شعبه → صندوق)"
            icon={Route}
          >
            <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {data.journey.map((kpi) => (
                <AnalyticsKpiCard
                  key={kpi.id}
                  title={kpi.title}
                  value={formatNumber(kpi.value)}
                  accent={kpi.accent ?? "blue"}
                  icon={Route}
                />
              ))}
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              {data.journeyFunnel.length > 0 && (
                <FunnelChartCard
                  title="قیف تبدیل آنلاین"
                  description="ارتفاع نسبی مراحل در بازه انتخابی"
                  data={data.journeyFunnel}
                />
              )}
              {data.instoreFunnel.length > 0 && (
                <FunnelChartCard
                  title="قیف حضوری (صندوق)"
                  description="بازدید شعبه → خرید → تکرار"
                  data={data.instoreFunnel}
                />
              )}
              <PieChartCard
                title="کوهورت خریداران"
                description="ثبت‌نام بدون خرید در برابر خریداران"
                data={data.journeyCohort}
              />
              <LineChartCard
                title="روند روزانه ثبت‌نام، ورود و مشتری اول"
                description="۱۴ روز پایانی بازه"
                data={data.journeyTrend}
                money={false}
                series={[
                  { key: "registrations", name: "ثبت‌نام", color: "#2563eb" },
                  { key: "logins", name: "ورود", color: "#64748b" },
                  { key: "firstBuyers", name: "خریدار اول", color: "#0f766e" },
                ]}
              />
            </div>
          </SectionPanel>

          {/* ۳. کانال و ردپا */}
          <SectionPanel
            title="کانال و ردپای خرید"
            description="ارزش خرید به‌تفکیک کانال و ترکیب مشتریان تک‌کاناله / چندکاناله"
            icon={Store}
          >
            <div className="grid gap-3 lg:grid-cols-2">
              <PieChartCard
                title="ارزش خرید به‌تفکیک کانال"
                data={data.channelMix}
              />
              <PieChartCard
                title="ترکیب ردپای مشتری"
                description="فقط آنلاین / فقط حضوری / هر دو / عمده"
                data={data.footprintMix}
              />
            </div>
          </SectionPanel>

          {/* ۴. گروه‌بندی RFM */}
          <SectionPanel
            title="گروه‌بندی RFM"
            description="توزیع ۸ گروه مشتری (هم‌تراز شونیز) و ۱۰ مشتری برتر"
            icon={PieChart}
            action={
              <p className="max-w-xs text-[11px] leading-4 text-slate-500">
                با فیلتر کانال=حضوری، سگمنت و لیست برتر فقط روی خریداران صندوق
                بازسازی می‌شود.
              </p>
            }
          >
            <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {data.segments.map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => {
                    setSegmentFilter((prev) =>
                      prev === seg.id ? "all" : seg.id,
                    );
                    setPage(0);
                  }}
                  className={cn(
                    "rounded-xl border border-t-[3px] bg-slate-50/80 px-3 py-3 text-right transition-colors hover:bg-white",
                    segmentFilter === seg.id && "bg-white ring-2 ring-teal-600/30",
                  )}
                  style={{ borderTopColor: seg.color }}
                  title={seg.rule}
                >
                  <p className="text-lg font-semibold tabular-nums text-slate-900">
                    {formatNumber(seg.value)}
                  </p>
                  <p className="text-xs font-medium text-slate-700">{seg.name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {formatNumber(seg.pct)}٪ از کل · {RFM_SEGMENTS[seg.id].description}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              <PieChartCard
                title="توزیع گروه‌های مشتری"
                data={data.segments}
              />
              <BarChartCard
                title="۱۰ مشتری برتر (ارزش خرید)"
                description="میله‌ها سهم آنلاین / حضوری را نشان می‌دهند"
                data={data.topCustomers}
                layout="vertical"
                money
                bars={[
                  { key: "online", name: "آنلاین", color: "#0f766e" },
                  { key: "instore", name: "حضوری", color: "#d97706" },
                ]}
                stackId="ch"
              />
            </div>
          </SectionPanel>

          {/* ۵. جدول RFM */}
          <SectionPanel
            title="جدول RFM مشتریان"
            description="جستجو، فیلتر گروه و صفحه‌بندی — لینک به مخاطب و باشگاه"
            icon={Users}
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="جستجوی نام، موبایل، کد RFM…"
                className="h-9 min-w-[220px] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              />
              <select
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                value={segmentFilter}
                onChange={(e) => {
                  setSegmentFilter(e.target.value);
                  setPage(0);
                }}
              >
                <option value="all">همه گروه‌ها</option>
                {data.segments.map((seg) => (
                  <option key={seg.id} value={seg.id}>
                    {seg.name}
                  </option>
                ))}
              </select>
              <span className="text-xs text-slate-500">
                {formatNumber(filteredRows.length)} مشتری
              </span>
            </div>

            {filteredRows.length === 0 ? (
              <EmptyState
                title="ردیف مطابق جستجو نیست"
                description="عبارت یا گروه RFM را تغییر دهید."
              />
            ) : (
              <>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="px-3 py-2 text-right font-medium">مشتری</th>
                        <th className="px-3 py-2 text-right font-medium">موبایل</th>
                        <th className="px-3 py-2 text-right font-medium">تازگی</th>
                        <th className="px-3 py-2 text-right font-medium">آخرین خرید</th>
                        <th className="px-3 py-2 text-right font-medium">تکرار</th>
                        <th className="px-3 py-2 text-right font-medium">ارزش</th>
                        <th className="px-3 py-2 text-right font-medium">آنلاین٪</th>
                        <th className="px-3 py-2 text-right font-medium">حضوری٪</th>
                        <th className="px-3 py-2 text-right font-medium">شعبه آخر</th>
                        <th className="px-3 py-2 text-right font-medium">ردپا</th>
                        <th className="px-3 py-2 text-right font-medium">R/F/M</th>
                        <th className="px-3 py-2 text-right font-medium">گروه</th>
                        <th className="px-3 py-2 text-right font-medium">لینک</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pageRows.map((row) => (
                        <tr key={row.customerId} className="hover:bg-slate-50/80">
                          <td className="px-3 py-2.5 font-medium text-slate-800">
                            {row.name}
                            {row.clubMember && (
                              <span className="mr-1.5 inline-flex rounded bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-700">
                                باشگاه
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums text-slate-600" dir="ltr">
                            {row.mobile}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums text-slate-700">
                            {formatNumber(row.recencyDays)} روز
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {formatJalaliShort(row.lastOrderAt)}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums">
                            {formatNumber(row.frequency)}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums font-medium">
                            {formatMoney(row.monetary, false)}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums text-teal-700">
                            {formatNumber(row.onlineShare)}٪
                          </td>
                          <td className="px-3 py-2.5 tabular-nums text-amber-700">
                            {formatNumber(row.instoreShare)}٪
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {row.lastLocationName}
                          </td>
                          <td className="px-3 py-2.5">
                            <span className="text-xs text-slate-600">
                              {row.footprintLabel}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs tabular-nums">
                              {row.rfm}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <span
                              className="inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium text-white"
                              style={{ background: row.segmentColor }}
                            >
                              {row.segmentLabel}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="flex flex-col gap-1 text-xs">
                              <Link
                                href={`/contacts?type=customer&q=${encodeURIComponent(row.name)}`}
                                className="text-teal-700 hover:underline"
                              >
                                مخاطب
                              </Link>
                              {row.clubMember && (
                                <Link
                                  href="/analytics/reports/club"
                                  className="text-amber-700 hover:underline"
                                >
                                  باشگاه
                                </Link>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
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
                      onClick={() =>
                        setPage((p) => Math.min(pageCount - 1, p + 1))
                      }
                      className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs disabled:opacity-40"
                    >
                      بعدی
                    </button>
                  </div>
                </div>
              </>
            )}
          </SectionPanel>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
            <span>لنز کانال فعال:</span>
            {filter.channel === "all" ? (
              <span className="font-medium text-slate-700">همه کانال‌ها</span>
            ) : (
              <ChannelBadge channel={filter.channel} />
            )}
            <span className="text-slate-300">|</span>
            <span>
              میانگین RFM: R={formatNumber(data.avgR)} · F=
              {formatNumber(data.avgF)} · M={formatNumber(data.avgM)}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
