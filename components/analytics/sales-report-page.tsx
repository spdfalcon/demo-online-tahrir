"use client";

import { useMemo, useState } from "react";
import {
  BarChart2,
  FileDown,
  Package,
  Percent,
  ShoppingBag,
  Store,
  Target,
  TicketPercent,
  Truck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import {
  AreaChartCard,
  BarChartCard,
  FunnelChartCard,
  LineChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { TargetGaugeCard } from "@/components/analytics/target-gauge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { buildSalesAnalyticsPayload } from "@/lib/analytics/build-sales-report";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import { channelColors } from "@/lib/data/channels";
import { getLocationName } from "@/lib/data/locations";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";

export function SalesAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const [toast, setToast] = useState<string | null>(null);
  const [channelLens, setChannelLens] = useState<"all" | "online" | "instore">(
    "all",
  );

  const data = useMemo(() => buildSalesAnalyticsPayload(filter), [filter]);

  const activeLens: "all" | "online" | "instore" =
    filter.channel === "online" || filter.channel === "instore"
      ? filter.channel
      : channelLens;

  const showOnline = activeLens === "all" || activeLens === "online";
  const showInstore = activeLens === "all" || activeLens === "instore";

  const exportToast = (kind: string) => {
    setToast(`دانلود ${kind} شروع شد`);
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · فروش"
        description="تحلیل چندکاناله فروش آنلاین، حضوری و عمده — هم‌تراز پنل تحلیلی شونیز"
        actions={
          <>
            <HeaderButton href="/analytics/ops/sales" variant="secondary">
              عملیات فروش
            </HeaderButton>
            <HeaderButton variant="secondary" onClick={() => exportToast("PDF")}>
              PDF
            </HeaderButton>
            <HeaderButton variant="secondary" onClick={() => exportToast("Excel")}>
              <FileDown className="ml-1.5 size-4" />
              Excel
            </HeaderButton>
          </>
        }
      />

      <AnalyticsFilterBar value={filter} onChange={onFilterChange} title="فیلتر گزارش فروش" />

      {(filter.channel === "all" || filter.channel === "wholesale") && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
          <span className="px-2 text-xs font-medium text-slate-500">
            لنز کانال:
          </span>
          {(
            [
              { id: "all" as const, label: "همه (مقایسه)" },
              { id: "online" as const, label: "فقط آنلاین" },
              { id: "instore" as const, label: "فقط حضوری" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setChannelLens(opt.id)}
              className={
                activeLens === opt.id
                  ? "h-8 rounded-lg bg-teal-700 px-3 text-xs font-medium text-white"
                  : "h-8 rounded-lg px-3 text-xs font-medium text-slate-600 hover:bg-slate-50"
              }
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {/* ۱. شاخص‌های فروش */}
      <SectionPanel
        title="شاخص‌های فروش"
        description="فروش امروز، ناخالص و خالص بازه، سفارشات و تخفیف"
        icon={BarChart2}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          <AnalyticsKpiCard
            title="فروش امروز (خالص)"
            value={formatMoney(data.salesKpis.todayNet, false)}
            hint="تومان"
            icon={Wallet}
            accent="teal"
          />
          <AnalyticsKpiCard
            title="فروش ناخالص"
            value={formatMoney(data.salesKpis.gross, false)}
            hint="بازه انتخاب‌شده"
            icon={ShoppingBag}
            accent="blue"
          />
          <AnalyticsKpiCard
            title="فروش خالص"
            value={formatMoney(data.salesKpis.net, false)}
            hint="پس از تخفیف"
            icon={Wallet}
            accent="teal"
          />
          <AnalyticsKpiCard
            title="کل تخفیف"
            value={formatMoney(data.salesKpis.discount, false)}
            hint={`کوپن: ${formatMoney(data.salesKpis.couponDiscount, false)}`}
            icon={Percent}
            accent="violet"
          />
          <AnalyticsKpiCard
            title="سفارش / فاکتور پرداخت‌شده"
            value={formatNumber(data.salesKpis.ordersPaid)}
            hint="تعداد در بازه"
            icon={ShoppingBag}
            accent="amber"
          />
          <AnalyticsKpiCard
            title="سهم کانال غالب"
            value={
              data.charts.channelShare.slice().sort((a, b) => b.value - a.value)[0]
                ?.name ?? "—"
            }
            hint={formatMoney(
              data.charts.channelShare.slice().sort((a, b) => b.value - a.value)[0]
                ?.value ?? 0,
              false,
            )}
            icon={Store}
            accent="slate"
          />
        </div>
      </SectionPanel>

      {/* ۲. تحقق تارگت */}
      <SectionPanel
        title="تحقق تارگت فروش"
        description="تارگت روزانه فروش خالص و تفکیک کانال برای امروز"
        icon={Target}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
            {data.dayTargets.map((gauge) => (
              <TargetGaugeCard key={gauge.key} gauge={gauge} />
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {data.channelTargets.map((gauge) => (
              <TargetGaugeCard key={gauge.key} gauge={gauge} />
            ))}
          </div>
        </div>
      </SectionPanel>

      {/* ۳. کانال و شعبه */}
      <SectionPanel
        title="کانال و شعبه"
        description="تفکیک آنلاین / حضوری / عمده و عملکرد شعب"
        icon={Store}
      >
        <div className="grid gap-4 xl:grid-cols-3">
          <PieChartCard
            title="سهم کانال‌های فروش"
            data={data.charts.channelShare}
            donut
          />
          <AreaChartCard
            title="روند فروش به‌تفکیک کانال"
            description="میلیون تومان"
            className="xl:col-span-2"
            data={data.charts.channelTrend}
            series={[
              { key: "online", color: channelColors.online, name: "آنلاین" },
              { key: "instore", color: channelColors.instore, name: "حضوری" },
              { key: "wholesale", color: channelColors.wholesale, name: "عمده" },
            ]}
          />
          <BarChartCard
            title="فروش به‌تفکیک شعبه"
            description="محور بر حسب میلیون تومان"
            className="xl:col-span-2"
            data={data.charts.locationSales}
            bars={[{ key: "value", color: "#0f766e", name: "فروش" }]}
            layout="vertical"
          />
          {showInstore && (
          <BarChartCard
            title="صندوق‌های باز / فروش شیفت"
            description="فروش تجمعی شیفت جاری — اختصاصی حضوری"
            data={data.charts.posShift}
            bars={[{ key: "value", color: "#059669", name: "فروش شیفت" }]}
            money
          />
          )}
        </div>
        {showInstore && data.openRegisters.length > 0 && (
          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-100">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">شعبه</th>
                  <th className="px-3 py-2 text-right font-medium">صندوقدار</th>
                  <th className="px-3 py-2 text-right font-medium">فاکتور</th>
                  <th className="px-3 py-2 text-right font-medium">فروش شیفت</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {data.openRegisters.map((reg) => (
                  <tr key={reg.id} className="border-t border-slate-100">
                    <td className="px-3 py-2">{reg.location}</td>
                    <td className="px-3 py-2 text-slate-600">{reg.cashier}</td>
                    <td className="px-3 py-2 tabular-nums">{formatNumber(reg.invoiceCount)}</td>
                    <td className="px-3 py-2 tabular-nums">{formatMoney(reg.total, false)}</td>
                    <td className="px-3 py-2 text-emerald-600">{reg.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionPanel>

      {/* ۴. ورود / ثبت‌نام + ترافیک صندوق */}
      <SectionPanel
        title="ورود، ثبت‌نام و ترافیک"
        description="فعالیت کاربران آنلاین و مقایسه با سفارش؛ برای حضوری معادل فاکتور صندوق"
        icon={UserPlus}
      >
        <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <AnalyticsKpiCard
            title="ثبت‌نام جدید"
            value={formatNumber(data.userKpis.registrations)}
            icon={UserPlus}
            accent="blue"
          />
          <AnalyticsKpiCard
            title="ورود کاربران"
            value={formatNumber(data.userKpis.logins)}
            icon={Users}
            accent="teal"
          />
          <AnalyticsKpiCard
            title="تکمیل نام پروفایل"
            value={formatNumber(data.userKpis.namedProfiles)}
            icon={Users}
            accent="slate"
          />
          <AnalyticsKpiCard
            title="نسبت سفارش به ورود"
            value={`${formatNumber(data.userKpis.orderLoginRatio)}٪`}
            icon={ShoppingBag}
            accent="amber"
          />
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
          <LineChartCard
            title="روند ثبت‌نام"
            data={data.charts.registrations}
            series={[{ key: "value", color: "#2563eb", name: "ثبت‌نام" }]}
          />
          <LineChartCard
            title="ورود کاربران"
            data={data.charts.logins}
            series={[{ key: "value", color: "#0f766e", name: "ورود" }]}
          />
          <LineChartCard
            title="مقایسه سفارش و ورود"
            data={data.charts.ordersVsLogins}
            series={[
              { key: "orders", color: "#d97706", name: "سفارش" },
              { key: "logins", color: "#64748b", name: "ورود (÷۴)" },
            ]}
          />
        </div>
      </SectionPanel>

      {/* ۵. سفارشات و فاکتورها */}
      <SectionPanel
        title="سفارشات و فاکتورها"
        description="روند فروش، قیف، وضعیت، پرداخت و پراکندگی جغرافیایی"
        icon={ShoppingBag}
      >
        <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <AnalyticsKpiCard
            title="پرداخت‌شده"
            value={formatNumber(data.orderKpis.paid)}
            icon={ShoppingBag}
            accent="teal"
          />
          <AnalyticsKpiCard
            title="تحویل‌شده"
            value={formatNumber(data.orderKpis.delivered)}
            icon={Truck}
            accent="blue"
          />
          <AnalyticsKpiCard
            title="لغو / مرجوع"
            value={formatNumber(data.orderKpis.cancelled)}
            icon={ShoppingBag}
            accent="rose"
          />
          <AnalyticsKpiCard
            title="سهم کوپن"
            value={`${formatNumber(data.orderKpis.couponShare)}٪`}
            icon={TicketPercent}
            accent="violet"
          />
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <AreaChartCard
            title="روند فروش ناخالص و خالص"
            description="میلیون تومان"
            data={data.charts.revenueTrend}
            series={[
              { key: "gross", color: "#94a3b8", name: "ناخالص" },
              { key: "net", color: "#0f766e", name: "خالص" },
            ]}
          />
          {showOnline && (
            <FunnelChartCard
              title="قیف سفارش آنلاین"
              description="بازدید → سبد → پرداخت → تحویل"
              data={data.charts.funnel}
            />
          )}
          {showInstore && (
            <FunnelChartCard
              title="قیف فروش حضوری"
              description="ورود شعبه → صندوق → پرداخت → تحویل فوری"
              data={data.charts.funnelInstore}
            />
          )}
          <PieChartCard title="وضعیت سفارشات" data={data.charts.orderStatus} />
          <PieChartCard
            title="ترکیب روش پرداخت"
            description="نقد / کارت / آنلاین / نسیه / کیف پول"
            data={data.charts.paymentMix}
            donut
          />
          <BarChartCard
            title="فروش به تفکیک شهر"
            data={data.charts.cities.map((c) => ({ name: c.name, value: c.value }))}
            bars={[{ key: "value", color: "#2563eb", name: "فروش" }]}
          />
        </div>
      </SectionPanel>

      {/* ۶. تخفیف و کوپن */}
      <SectionPanel
        title="تخفیف و کوپن"
        description="سهم سفارش‌های دارای کوپن و تفکیک نوع تخفیف"
        icon={TicketPercent}
      >
        <div className="grid gap-4 xl:grid-cols-3">
          <PieChartCard title="سهم با / بدون کوپن" data={data.charts.couponShare} donut />
          <PieChartCard title="تفکیک نوع تخفیف" data={data.charts.discountSplit} />
          <BarChartCard
            title="برترین کدهای تخفیف"
            data={data.charts.topCoupons}
            bars={[{ key: "value", color: "#7c3aed", name: "اثر ریالی" }]}
          />
        </div>
      </SectionPanel>

      {/* ۷. بازه تحویل */}
      {showOnline && (
      <SectionPanel
        title="بازه تحویل (آنلاین)"
        description="توزیع سفارش‌ها در تایم‌اسلات و وضعیت تحویل بازه‌دار — فقط کانال آنلاین"
        icon={Truck}
      >
        <div className="grid gap-4 xl:grid-cols-2">
          <PieChartCard title="سفارش به تفکیک بازه زمانی" data={data.charts.timeSlices} />
          <PieChartCard
            title="وضعیت سفارشات دارای تایم‌اسلات"
            data={data.charts.timeSliceStatus}
          />
        </div>
      </SectionPanel>
      )}

      {/* ۸. مشتریان */}
      <SectionPanel
        title="مشتریان"
        description="خرید اول در برابر تکراری و مشتریان برتر بازه"
        icon={Users}
      >
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <AnalyticsKpiCard
            title="خرید اول"
            value={formatNumber(data.customerKpis.firstBuyers)}
            icon={UserPlus}
            accent="blue"
          />
          <AnalyticsKpiCard
            title="خریدار تکراری"
            value={formatNumber(data.customerKpis.repeatBuyers)}
            icon={Users}
            accent="teal"
          />
          <AnalyticsKpiCard
            title="بیشترین خرید"
            value={formatMoney(data.customerKpis.topPurchase, false)}
            icon={Wallet}
            accent="amber"
          />
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <PieChartCard title="خرید اول در برابر تکراری" data={data.charts.repeatCustomers} donut />
          <BarChartCard
            title="مشتریان برتر"
            data={data.charts.topCustomers}
            bars={[{ key: "value", color: "#0f766e", name: "خرید" }]}
            layout="vertical"
          />
        </div>
      </SectionPanel>

      {/* ۹. محصولات پرفروش و بازدید */}
      <SectionPanel
        title="محصولات پرفروش و بازدید"
        description="رتبه‌بندی فروش، بازدید دوره و مقایسه بازدید با فروش"
        icon={Package}
      >
        <div className="grid gap-4 xl:grid-cols-2">
          <BarChartCard
            title="پرفروش‌ترین محصولات"
            data={data.charts.topProducts}
            bars={[{ key: "value", color: "#0f766e", name: "فروش" }]}
            layout="vertical"
          />
          <BarChartCard
            title="بازدید دوره"
            data={data.charts.productViewsPeriod}
            bars={[{ key: "value", color: "#2563eb", name: "بازدید" }]}
            money={false}
            layout="vertical"
          />
          <BarChartCard
            title="کل بازدید تجمعی"
            data={data.charts.productViewsTotal}
            bars={[{ key: "value", color: "#0891b2", name: "بازدید کل" }]}
            money={false}
            layout="vertical"
          />
          <BarChartCard
            title="بازدید در برابر فروش"
            description="فروش به واحد تقریبی سفارش"
            data={data.charts.viewsVsSales}
            bars={[
              { key: "views", color: "#94a3b8", name: "بازدید" },
              { key: "sales", color: "#0f766e", name: "فروش (واحد)" },
            ]}
            money={false}
          />
        </div>
      </SectionPanel>

      {/* جدول آخرین فروش‌ها */}
      <Panel
        title="آخرین فروش‌ها"
        description="فاکتورهای فیلترشده با بج کانال و شعبه"
      >
        {data.recentSales.length === 0 ? (
          <EmptyState
            title="فروشی با این فیلتر نیست"
            description="شعبه یا کانال را تغییر دهید یا بازه را گسترده‌تر کنید."
            action={
              <Link
                href="/analytics/ops/sales"
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                رفتن به عملیات فروش
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">فاکتور</th>
                  <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  <th className="px-3 py-2 text-right font-medium">مشتری</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                  <th className="px-3 py-2 text-right font-medium">شعبه</th>
                  <th className="px-3 py-2 text-right font-medium">مبلغ</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {data.recentSales.map((sale) => (
                  <tr key={sale.id} className="border-t border-slate-50 hover:bg-slate-50/80">
                    <td className="px-3 py-2 font-medium tabular-nums text-slate-800">
                      {sale.invoiceNo}
                    </td>
                    <td className="px-3 py-2 tabular-nums text-slate-600">
                      {formatJalaliShort(sale.date)}
                    </td>
                    <td className="px-3 py-2">{sale.customer}</td>
                    <td className="px-3 py-2">
                      <ChannelBadge channel={sale.channel} />
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {getLocationName(sale.locationId)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatMoney(sale.amount, false)}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {sale.paymentStatus === "paid"
                        ? "پرداخت‌شده"
                        : sale.paymentStatus === "credit"
                          ? "نسیه"
                          : sale.paymentStatus === "partial"
                            ? "جزئی"
                            : "در انتظار"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {toast && (
        <div className="fixed bottom-6 left-6 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
