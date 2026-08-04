"use client";

import { useMemo, useState } from "react";
import {
  CreditCard,
  Wallet,
} from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import {
  AreaChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildWalletAnalyticsPayload } from "@/lib/analytics/build-wallet-report";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import {
  walletReasonLabels,
} from "@/lib/data/analytics/wallet-ledger";
import { getLocationName } from "@/lib/data/locations";
import { ChannelBadge } from "@/components/ui/channel-badge";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const creditStatusLabel = {
  ok: "سالم",
  near_limit: "نزدیک سقف",
  overdue: "معوق",
} as const;

export function WalletAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 8;

  const data = useMemo(() => buildWalletAnalyticsPayload(filter), [filter]);

  const filteredTx = useMemo(() => {
    const q = query.trim();
    if (!q) return data.transactions;
    return data.transactions.filter(
      (t) =>
        t.customerName.includes(q) ||
        t.mobile.includes(q) ||
        t.note.includes(q) ||
        (t.orderRef?.includes(q) ?? false),
    );
  }, [data.transactions, query]);

  const pageCount = Math.max(1, Math.ceil(filteredTx.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = filteredTx.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize,
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · کیف پول"
        description="موجودی و گردش کیف پول سایت + اعتبار نسیه عمده/حضوری"
        actions={
          <>
            <HeaderButton href="/analytics/ops/wallet" variant="secondary">
              عملیات کیف پول
            </HeaderButton>
            <HeaderButton href="/account/payment-account-report" variant="secondary">
              تراکنش خزانه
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
        title="فیلتر گزارش کیف پول"
        description="کیف پول سایت عمدتاً آنلاین است؛ اعتبار نسیه با فیلتر کانال/شعبه جدا فیلتر می‌شود"
      />

      {data.empty ? (
        <EmptyState
          title="داده‌ای با این فیلتر نیست"
          description="برای کیف پول سایت کانال آنلاین را انتخاب کنید؛ برای نسیه کانال عمده یا حضوری."
        />
      ) : (
        <>
          <SectionPanel
            title="شاخص‌های کیف پول"
            description="موجودی کل، واریز و برداشت دوره — فروشگاه آنلاین"
            icon={Wallet}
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
                  icon={Wallet}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel
            title="نمودارها"
            description="روند روزانه واریز/برداشت و تفکیک نوع عملیات"
            icon={Wallet}
          >
            <div className="space-y-3">
              <AreaChartCard
                title="روند روزانه واریز و برداشت"
                data={data.dailyTrend}
                series={[
                  { key: "deposit", name: "واریز", color: "#0f766e" },
                  { key: "withdraw", name: "برداشت", color: "#e11d48" },
                ]}
              />
              <div className="grid gap-3 lg:grid-cols-2">
                <PieChartCard title="ترکیب واریز و برداشت" data={data.kindMix} />
                <PieChartCard title="تفکیک بر اساس دلیل" data={data.reasonMix} />
              </div>
            </div>
          </SectionPanel>

          <SectionPanel
            title="اسناد کیف پول"
            description="تراکنش‌های بازه — عمدتاً پرداخت سفارش آنلاین"
            icon={Wallet}
          >
            <div className="mb-3 flex flex-wrap gap-2">
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="جستجو…"
                className="h-9 min-w-[220px] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              />
            </div>
            {filteredTx.length === 0 ? (
              <EmptyState
                title="تراکنشی نیست"
                description="با فیلتر حضوری، کیف پول سایت خالی می‌ماند — به سکشن اعتبار نسیه نگاه کنید."
              />
            ) : (
              <>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                        <th className="px-3 py-2 text-right font-medium">مشتری</th>
                        <th className="px-3 py-2 text-right font-medium">نوع</th>
                        <th className="px-3 py-2 text-right font-medium">دسته</th>
                        <th className="px-3 py-2 text-right font-medium">مبلغ</th>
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
                            <p className="font-medium">{row.customerName}</p>
                            <p className="text-[11px] text-slate-500" dir="ltr">
                              {row.mobile}
                            </p>
                          </td>
                          <td className="px-3 py-2.5 text-xs">
                            {row.kind === "deposit" ? "واریز" : "برداشت"}
                          </td>
                          <td className="px-3 py-2.5 text-xs">
                            {walletReasonLabels[row.reason]}
                          </td>
                          <td
                            className={
                              row.kind === "deposit"
                                ? "px-3 py-2.5 tabular-nums font-medium text-teal-700"
                                : "px-3 py-2.5 tabular-nums font-medium text-rose-600"
                            }
                          >
                            {formatMoney(row.amount, false)}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums">
                            {formatMoney(row.balanceAfter, false)}
                          </td>
                          <td className="px-3 py-2.5 text-xs">{row.orderRef ?? "—"}</td>
                          <td className="max-w-[180px] truncate px-3 py-2.5 text-xs text-slate-500">
                            {row.note}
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

          {data.balances.length > 0 && (
            <SectionPanel
              title="کیف پول‌های دارای موجودی"
              description="کاربران با بالاترین موجودی"
              icon={Wallet}
            >
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-right font-medium">مشتری</th>
                      <th className="px-3 py-2 text-right font-medium">موبایل</th>
                      <th className="px-3 py-2 text-right font-medium">موجودی</th>
                      <th className="px-3 py-2 text-right font-medium">آخرین به‌روزرسانی</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.balances.map((b) => (
                      <tr key={b.customerId}>
                        <td className="px-3 py-2.5 font-medium">{b.name}</td>
                        <td className="px-3 py-2.5 tabular-nums" dir="ltr">
                          {b.mobile}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums font-medium text-teal-700">
                          {formatMoney(b.balance, false)}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          {formatJalaliShort(b.updatedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionPanel>
          )}

          <SectionPanel
            title="اعتبار / نسیه مشتری"
            description="افزونه چندکاناله — جدا از کیف پول سایت؛ مناسب عمده و حضوری"
            icon={CreditCard}
          >
            <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {data.creditKpis.map((kpi) => (
                <AnalyticsKpiCard
                  key={kpi.id}
                  title={kpi.title}
                  value={
                    kpi.format === "money"
                      ? formatMoney(kpi.value, false)
                      : formatNumber(kpi.value)
                  }
                  hint={kpi.hint}
                  accent={kpi.accent ?? "amber"}
                  icon={CreditCard}
                />
              ))}
            </div>
            {data.credits.length === 0 ? (
              <EmptyState
                title="حساب اعتباری با این فیلتر نیست"
                description="کانال عمده یا همه کانال‌ها را انتخاب کنید."
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-right font-medium">مشتری</th>
                      <th className="px-3 py-2 text-right font-medium">کانال</th>
                      <th className="px-3 py-2 text-right font-medium">شعبه</th>
                      <th className="px-3 py-2 text-right font-medium">سقف</th>
                      <th className="px-3 py-2 text-right font-medium">مصرف</th>
                      <th className="px-3 py-2 text-right font-medium">مانده</th>
                      <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                      <th className="px-3 py-2 text-right font-medium">آخرین فاکتور</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.credits.map((c) => (
                      <tr key={c.id}>
                        <td className="px-3 py-2.5">
                          <p className="font-medium">{c.name}</p>
                          <p className="text-[11px] text-slate-500" dir="ltr">
                            {c.mobile}
                          </p>
                        </td>
                        <td className="px-3 py-2.5">
                          <ChannelBadge channel={c.channel} />
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          {getLocationName(c.locationId)}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums">
                          {formatMoney(c.creditLimit, false)}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums">
                          {formatMoney(c.used, false)}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums font-medium text-teal-700">
                          {formatMoney(c.available, false)}
                        </td>
                        <td className="px-3 py-2.5 text-xs">
                          {creditStatusLabel[c.status]}
                        </td>
                        <td className="px-3 py-2.5 text-xs">{c.lastInvoice ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionPanel>
        </>
      )}
    </div>
  );
}
