"use client";

import Link from "next/link";
import {
  AlertTriangle,
  PackageMinus,
  ShoppingBag,
  TrendingUp,
  Truck,
  WalletCards,
} from "lucide-react";
import { activities } from "@/lib/data/activities";
import { openRegisters } from "@/lib/data/pos";
import { getHomeMetrics } from "@/lib/data/home";
import { getLocationName } from "@/lib/data/locations";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliDateTime,
  formatJalaliShort,
  formatMoney,
  formatNumber,
  formatPercent,
} from "@/lib/utils/format";
import { StatCard } from "@/components/ui/stat-card";
import { Panel } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { ChannelCharts } from "@/components/home/channel-charts";

const paymentLabels = {
  paid: "پرداخت‌شده",
  partial: "جزئی",
  credit: "نسیه",
  pending: "در انتظار",
} as const;

const paymentVariant = {
  paid: "success",
  partial: "warning",
  credit: "info",
  pending: "muted",
} as const;

const shipmentLabels = {
  queued: "در صف",
  preparing: "آماده‌سازی",
  shipped: "ارسال‌شده",
  delivered: "تحویل",
} as const;

export function HomeDashboard() {
  const { locationId, channel, datePreset } = useWorkspace();
  const metrics = getHomeMetrics(locationId, datePreset, channel);

  const filteredActivities = activities.filter((item) => {
    if (locationId !== "all" && item.locationId && item.locationId !== locationId) {
      return false;
    }
    if (channel !== "all" && item.channel && item.channel !== channel) {
      return false;
    }
    return true;
  });

  const filteredRegisters = openRegisters.filter((item) =>
    locationId === "all" ? true : item.locationId === locationId,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">خانه</h1>
          <p className="mt-1 text-sm text-slate-500">
            نمای لحظه‌ای فروش چندکاناله، موجودی شعب و فعالیت‌های امروز
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/pos/create"
            className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"
          >
            صندوق فروش
          </Link>
          <Link
            href="/sells"
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            همه فروش‌ها
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="فروش امروز"
          value={formatMoney(metrics.todayAmount)}
          hint={`${formatNumber(metrics.todayCount)} فاکتور`}
          trend={{
            label: `${formatPercent(metrics.todayGrowth)} نسبت به دیروز`,
            positive: metrics.todayGrowth >= 0,
          }}
          icon={ShoppingBag}
          accent="teal"
        />
        <StatCard
          title="فروش این ماه"
          value={formatMoney(metrics.monthAmount)}
          hint={`${formatNumber(metrics.monthCount)} فاکتور در ماه`}
          icon={TrendingUp}
          accent="blue"
        />
        <StatCard
          title="سود تقریبی ماه"
          value={formatMoney(metrics.approxProfit)}
          hint="فروش − بهای تمام‌شده"
          icon={WalletCards}
          accent="slate"
        />
        <StatCard
          title="سفارش آنلاین باز"
          value={formatNumber(metrics.openOnlineOrders)}
          hint="در صف، آماده‌سازی یا ارسال"
          icon={Truck}
          accent="amber"
        />
        <StatCard
          title="موجودی بحرانی"
          value={formatNumber(metrics.lowStockCount)}
          hint="زیر حداقل تعریف‌شده"
          icon={PackageMinus}
          accent="rose"
        />
      </div>

      <ChannelCharts
        channelBreakdown={metrics.channelBreakdown}
        salesByLocation={metrics.salesByLocation}
        dailyChannelSeries={metrics.dailyChannelSeries}
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="آخرین فروش‌ها"
          description="با برچسب کانال و محل کسب‌وکار"
          action={
            <Link href="/sells" className="text-xs font-medium text-teal-700">
              مشاهده همه
            </Link>
          }
          bodyClassName="overflow-x-auto p-0"
        >
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2.5 text-right font-medium">فاکتور</th>
                <th className="px-4 py-2.5 text-right font-medium">مشتری</th>
                <th className="px-4 py-2.5 text-right font-medium">کانال</th>
                <th className="px-4 py-2.5 text-right font-medium">محل</th>
                <th className="px-4 py-2.5 text-right font-medium">مبلغ</th>
                <th className="px-4 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.latestSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-slate-800">
                      {sale.invoiceNo}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatJalaliShort(sale.date)}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-slate-700">{sale.customer}</td>
                  <td className="px-4 py-2.5">
                    <ChannelBadge channel={sale.channel} />
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">
                    {getLocationName(sale.locationId)}
                  </td>
                  <td className="px-4 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(sale.amount, false)}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex flex-col items-start gap-1">
                      <Badge variant={paymentVariant[sale.paymentStatus]}>
                        {paymentLabels[sale.paymentStatus]}
                      </Badge>
                      {sale.shipmentStatus && (
                        <Badge variant="muted">
                          {shipmentLabels[sale.shipmentStatus]}
                        </Badge>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {metrics.latestSales.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="px-4 py-10 text-center text-sm text-slate-500">
                      با فیلتر فعلی فروشی یافت نشد. محل یا کانال را تغییر دهید.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Panel>

        <Panel
          title="آخرین خریدها"
          description="ورود کالا به انبار و شعب"
          action={
            <Link
              href="/purchases"
              className="text-xs font-medium text-teal-700"
            >
              مشاهده همه
            </Link>
          }
          bodyClassName="overflow-x-auto p-0"
        >
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2.5 text-right font-medium">مرجع</th>
                <th className="px-4 py-2.5 text-right font-medium">تأمین‌کننده</th>
                <th className="px-4 py-2.5 text-right font-medium">محل دریافت</th>
                <th className="px-4 py-2.5 text-right font-medium">اقلام</th>
                <th className="px-4 py-2.5 text-right font-medium">مبلغ</th>
                <th className="px-4 py-2.5 text-right font-medium">پرداخت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.latestPurchases.map((purchase) => (
                <tr key={purchase.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-slate-800">
                      {purchase.refNo}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatJalaliShort(purchase.date)}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-slate-700">
                    {purchase.supplier}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">
                    {getLocationName(purchase.locationId)}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(purchase.itemCount)}
                  </td>
                  <td className="px-4 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(purchase.amount, false)}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant={paymentVariant[purchase.paymentStatus]}>
                      {paymentLabels[purchase.paymentStatus]}
                    </Badge>
                  </td>
                </tr>
              ))}
              {metrics.latestPurchases.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    با فیلتر فعلی خریدی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="هشدار موجودی بحرانی"
          description="کالاهای زیر حداقل موجودی"
          className="xl:col-span-2"
          action={
            <Link
              href="/reports/stock-report"
              className="text-xs font-medium text-teal-700"
            >
              گزارش موجودی
            </Link>
          }
          bodyClassName="overflow-x-auto p-0"
        >
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2.5 text-right font-medium">کالا</th>
                <th className="px-4 py-2.5 text-right font-medium">محل</th>
                <th className="px-4 py-2.5 text-right font-medium">موجودی</th>
                <th className="px-4 py-2.5 text-right font-medium">حداقل</th>
                <th className="px-4 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.lowStock.map((item) => {
                const ratio = item.stock / item.minStock;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-800">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.sku} · {item.brand}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">
                      {getLocationName(item.locationId)}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-slate-800">
                      {formatNumber(item.stock)}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-slate-600">
                      {formatNumber(item.minStock)}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge variant={ratio < 0.25 ? "danger" : "warning"}>
                        <span className="inline-flex items-center gap-1">
                          <AlertTriangle className="size-3" />
                          {ratio < 0.25 ? "بحرانی" : "کم"}
                        </span>
                      </Badge>
                    </td>
                  </tr>
                );
              })}
              {metrics.lowStock.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    موجودی بحرانی برای فیلتر فعلی وجود ندارد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Panel>

        <div className="space-y-4">
          <Panel
            title="صندوق‌های باز"
            description="شیفت‌های فعال شعب حضوری"
            bodyClassName="space-y-3"
          >
            {filteredRegisters.length === 0 ? (
              <p className="text-sm text-slate-500">
                صندوق بازی برای این محل ثبت نشده است.
              </p>
            ) : (
              filteredRegisters.map((register) => (
                <div
                  key={register.id}
                  className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-800">
                      {getLocationName(register.locationId)}
                    </p>
                    <Badge variant="success">باز</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {register.cashier} · از{" "}
                    {formatJalaliDateTime(register.openedAt)}
                  </p>
                  <p className="mt-1 text-sm tabular-nums text-slate-700">
                    موجودی نقدی: {formatMoney(register.cashAmount)}
                  </p>
                </div>
              ))
            )}
          </Panel>

          <Panel
            title="فعالیت‌های اخیر"
            description="آخرین اقدامات کاربران"
            bodyClassName="space-y-3 max-h-80 overflow-y-auto"
          >
            {filteredActivities.map((activity) => (
              <div
                key={activity.id}
                className="border-b border-slate-100 pb-3 last:border-0 last:pb-0"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-slate-800">
                    {activity.action}
                  </p>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {formatJalaliDateTime(activity.at)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">{activity.entity}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <Badge variant="muted">{activity.user}</Badge>
                  {activity.locationId && (
                    <Badge variant="muted">
                      {getLocationName(activity.locationId)}
                    </Badge>
                  )}
                  {activity.channel && (
                    <ChannelBadge channel={activity.channel} />
                  )}
                </div>
              </div>
            ))}
          </Panel>
        </div>
      </div>
    </div>
  );
}
