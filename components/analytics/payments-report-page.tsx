"use client";

import { useMemo, useState } from "react";
import { CreditCard, Store } from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import {
  AreaChartCard,
  BarChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildPaymentsAnalyticsPayload } from "@/lib/analytics/build-payments-report";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import {
  paymentMethodLabels,
  paymentStatusLabels,
} from "@/lib/data/analytics/payments-coupons";
import { getLocationName } from "@/lib/data/locations";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

export function PaymentsAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const data = useMemo(() => buildPaymentsAnalyticsPayload(filter), [filter]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return data.rows;
    return data.rows.filter(
      (r) =>
        r.customer.includes(q) ||
        r.orderRef.includes(q) ||
        r.mobile.includes(q) ||
        (r.trackingCode?.includes(q) ?? false),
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
        title="گزارشات · پرداخت‌ها"
        description="درگاه، کیف پول، نقد، کارت‌خوان و نسیه — چندکاناله"
        actions={
          <>
            <HeaderButton href="/analytics/ops/payments" variant="secondary">
              عملیات پرداخت
            </HeaderButton>
            <HeaderButton href="/account/payment-account-report" variant="secondary">
              گزارش تراکنش خزانه
            </HeaderButton>
            <HeaderButton href="/pos" variant="secondary">
              نشست‌های صندوق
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
        title="فیلتر پرداخت‌ها"
        description="با کانال آنلاین: درگاه/کیف پول — با حضوری: نقد/کارت"
      />

      {data.empty ? (
        <EmptyState title="پرداختی نیست" description="فیلتر را عوض کنید." />
      ) : (
        <>
          <SectionPanel
            title="شاخص‌های پرداخت"
            description="مبلغ و تعداد موفق / ناموفق / در انتظار"
            icon={CreditCard}
          >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
                  icon={CreditCard}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel
            title="نمودارها"
            description="روند روزانه، وضعیت، روش و کانال"
            icon={CreditCard}
          >
            <div className="space-y-3">
              <AreaChartCard
                title="روند روزانه"
                data={data.dailyTrend}
                series={[
                  { key: "success", name: "موفق", color: "#0f766e" },
                  { key: "failed", name: "ناموفق", color: "#e11d48" },
                ]}
              />
              <div className="grid gap-3 lg:grid-cols-3">
                <PieChartCard title="تفکیک وضعیت" data={data.statusMix} />
                <PieChartCard
                  title="روش پرداخت (موفق)"
                  data={data.methodMix}
                />
                <PieChartCard
                  title="سهم کانال (مبلغ موفق)"
                  data={data.channelMix}
                />
              </div>
            </div>
          </SectionPanel>

          <SectionPanel
            title="پرداخت صندوق (حضوری)"
            description="نقد و کارت‌خوان متصل به نشست POS — فیلتر کانال=حضوری این بخش را پررنگ می‌کند"
            icon={Store}
          >
            {data.instorePosRows.length === 0 ? (
              <EmptyState
                title="پرداخت صندوق در فیلتر نیست"
                description="کانال را روی «حضوری» یا «همه» بگذارید و شعبه را گسترش دهید."
                className="py-8"
              />
            ) : (
              <div className="space-y-3">
                <BarChartCard
                  title="مبلغ موفق صندوق per شعبه"
                  data={data.instoreByLocation}
                  money
                  layout="vertical"
                  bars={[{ key: "value", name: "مبلغ", color: "#d97706" }]}
                />
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="px-3 py-2 text-right font-medium">
                          سفارش
                        </th>
                        <th className="px-3 py-2 text-right font-medium">
                          مشتری
                        </th>
                        <th className="px-3 py-2 text-right font-medium">
                          مبلغ
                        </th>
                        <th className="px-3 py-2 text-right font-medium">روش</th>
                        <th className="px-3 py-2 text-right font-medium">
                          شعبه
                        </th>
                        <th className="px-3 py-2 text-right font-medium">
                          نشست POS
                        </th>
                        <th className="px-3 py-2 text-right font-medium">
                          تاریخ
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.instorePosRows.slice(0, 12).map((row) => (
                        <tr key={row.id}>
                          <td className="px-3 py-2.5 text-xs">{row.orderRef}</td>
                          <td className="px-3 py-2.5 font-medium">
                            {row.customer}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums">
                            {formatMoney(row.amount, false)}
                          </td>
                          <td className="px-3 py-2.5 text-xs">
                            {paymentMethodLabels[row.method]}
                          </td>
                          <td className="px-3 py-2.5 text-xs">
                            {getLocationName(row.locationId)}
                          </td>
                          <td
                            className="px-3 py-2.5 font-mono text-xs"
                            dir="ltr"
                          >
                            {row.posSessionId}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {formatJalaliShort(row.date)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </SectionPanel>

          <SectionPanel
            title="پرداخت‌های اخیر"
            description="تراکنش‌های بازه انتخابی"
            icon={CreditCard}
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
                    <th className="px-3 py-2 text-right font-medium">شناسه</th>
                    <th className="px-3 py-2 text-right font-medium">سفارش</th>
                    <th className="px-3 py-2 text-right font-medium">مشتری</th>
                    <th className="px-3 py-2 text-right font-medium">مبلغ</th>
                    <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                    <th className="px-3 py-2 text-right font-medium">روش</th>
                    <th className="px-3 py-2 text-right font-medium">کانال</th>
                    <th className="px-3 py-2 text-right font-medium">شعبه</th>
                    <th className="px-3 py-2 text-right font-medium">رهگیری</th>
                    <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pageRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5 font-mono text-xs">{row.id}</td>
                      <td className="px-3 py-2.5 text-xs">{row.orderRef}</td>
                      <td className="px-3 py-2.5">
                        <p className="font-medium">{row.customer}</p>
                        <p className="text-[11px] text-slate-500" dir="ltr">
                          {row.mobile}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums font-medium">
                        {formatMoney(row.amount, false)}
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {paymentStatusLabels[row.status]}
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {paymentMethodLabels[row.method]}
                      </td>
                      <td className="px-3 py-2.5">
                        <ChannelBadge channel={row.channel} />
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {getLocationName(row.locationId)}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs">
                        {row.trackingCode ?? "—"}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {formatJalaliShort(row.date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex justify-between">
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
          </SectionPanel>
        </>
      )}
    </div>
  );
}
