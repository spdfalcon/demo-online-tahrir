"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  MapPin,
  Printer,
  RotateCcw,
  Truck,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/panel";
import { getLocationName, locationMap } from "@/lib/data/locations";
import { getSaleLines } from "@/lib/data/sale-lines";
import {
  carrierLabels,
  paymentStatusLabels,
  shipmentStatusLabels,
  shipmentStatusVariant,
  fulfillmentFlow,
} from "@/lib/data/sale-extras";
import { useDemoStore } from "@/lib/demo/store";
import type { PaymentStatus } from "@/lib/types";
import {
  formatJalali,
  formatJalaliDateTime,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const paymentVariant: Record<PaymentStatus, "success" | "warning" | "info" | "muted"> =
  {
    paid: "success",
    partial: "warning",
    credit: "info",
    pending: "muted",
  };

export function SaleDetailPage({ saleId }: { saleId: string }) {
  const store = useDemoStore();

  const sale = useMemo(
    () =>
      store.sales.find(
        (item) => item.id === saleId || item.invoiceNo === saleId,
      ),
    [store.sales, saleId],
  );

  const lines = useMemo(
    () => (sale ? getSaleLines(sale, store.products) : []),
    [sale, store.products],
  );

  const shipment = useMemo(
    () =>
      sale
        ? store.shipments.find(
            (item) => item.saleInvoiceNo === sale.invoiceNo,
          )
        : undefined,
    [store.shipments, sale],
  );

  const relatedReturns = useMemo(
    () =>
      sale
        ? store.saleReturns.filter(
            (item) => item.saleInvoiceNo === sale.invoiceNo,
          )
        : [],
    [store.saleReturns, sale],
  );

  const customer = useMemo(
    () =>
      sale
        ? store.customers.find(
            (item) =>
              (item.businessName ?? `${item.name} ${item.lastName ?? ""}`.trim()) ===
              sale.customer,
          )
        : undefined,
    [store.customers, sale],
  );

  if (!sale) {
    return (
      <div className="space-y-4">
        <Link
          href="/sells"
          className="inline-flex items-center gap-1 text-sm text-teal-700"
        >
          <ArrowRight className="size-4" />
          بازگشت به فروش‌ها
        </Link>
        <EmptyState
          title="فاکتور پیدا نشد"
          description="ممکن است دادهٔ دمو بازنشانی شده باشد. از فهرست فروش‌ها یک فاکتور دیگر انتخاب کنید."
        />
      </div>
    );
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const tax = Math.round(sale.amount - sale.amount / 1.09);
  const profit = sale.amount - sale.cost;
  const margin = sale.amount > 0 ? (profit / sale.amount) * 100 : 0;
  const location = locationMap[sale.locationId];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/sells"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            aria-label="بازگشت"
          >
            <ArrowRight className="size-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              فاکتور {sale.invoiceNo}
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              {formatJalaliDateTime(sale.date)} · {getLocationName(sale.locationId)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="size-4" />
            چاپ فاکتور
          </button>
          <Link
            href="/sell-return"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="size-4" />
            ثبت مرجوعی
          </Link>
          {shipment && (
            <Link
              href="/fulfillment"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"
            >
              <Truck className="size-4" />
              عملیات ارسال
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        {/* --------------------------- فاکتور --------------------------- */}
        <section className="print-area overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 p-5">
            <div>
              <p className="text-lg font-bold text-slate-900">آنلاین تحریر</p>
              <p className="mt-0.5 text-xs text-slate-500">
                لوازم‌التحریر و ملزومات اداری · onlinetahrir.ir
              </p>
              <p className="mt-2 text-xs text-slate-600">
                {location?.name} — {location?.city}
              </p>
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-900">
                فاکتور فروش
              </p>
              <p className="font-mono text-sm text-slate-700">
                {sale.invoiceNo}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {formatJalali(sale.date)}
              </p>
            </div>
          </div>

          <div className="grid gap-4 border-b border-slate-100 p-5 sm:grid-cols-2">
            <div>
              <p className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <User className="size-3.5" />
                خریدار
              </p>
              <p className="text-sm font-medium text-slate-800">
                {sale.customer}
              </p>
              {customer && (
                <>
                  <p className="text-xs text-slate-500">{customer.mobile}</p>
                  {customer.address && (
                    <p className="mt-0.5 text-xs text-slate-500">
                      {customer.address}
                    </p>
                  )}
                </>
              )}
            </div>
            <div>
              <p className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Building2 className="size-3.5" />
                کانال و محل فروش
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <ChannelBadge channel={sale.channel} />
                <span className="text-sm text-slate-700">
                  {getLocationName(sale.locationId)}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <Badge variant={paymentVariant[sale.paymentStatus]}>
                  {paymentStatusLabels[sale.paymentStatus]}
                </Badge>
                {sale.shipmentStatus && (
                  <Badge variant={shipmentStatusVariant[sale.shipmentStatus]}>
                    {shipmentStatusLabels[sale.shipmentStatus]}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-right text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">#</th>
                  <th className="px-4 py-2.5 font-medium">شرح کالا</th>
                  <th className="px-4 py-2.5 font-medium">تعداد</th>
                  <th className="px-4 py-2.5 font-medium">قیمت واحد</th>
                  <th className="px-4 py-2.5 font-medium">مبلغ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lines.map((line, index) => (
                  <tr key={line.productId}>
                    <td className="px-4 py-2.5 text-slate-400">
                      {formatNumber(index + 1)}
                    </td>
                    <td className="px-4 py-2.5">
                      <Link
                        href={`/products/${line.productId}`}
                        className="font-medium text-slate-800 hover:text-teal-700"
                      >
                        {line.name}
                      </Link>
                      <div className="font-mono text-[11px] text-slate-400">
                        {line.sku}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-slate-700">
                      {formatNumber(line.quantity)}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-slate-700">
                      {formatMoney(line.unitPrice, false)}
                    </td>
                    <td className="px-4 py-2.5 font-medium tabular-nums text-slate-900">
                      {formatMoney(line.lineTotal, false)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 p-5">
            <div className="ms-auto max-w-xs space-y-1.5 text-sm">
              <Row label="جمع اقلام" value={formatMoney(subtotal, false)} />
              <Row
                label="شامل مالیات ارزش افزوده ۹٪"
                value={formatMoney(tax, false)}
                muted
              />
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>مبلغ قابل پرداخت</span>
                <span className="tabular-nums">
                  {formatMoney(sale.amount, false)} تومان
                </span>
              </div>
            </div>
            <p className="mt-5 text-center text-[11px] text-slate-400">
              این فاکتور در سامانه آنلاین تحریر صادر شده است.
            </p>
          </div>
        </section>

        {/* --------------------------- کناری --------------------------- */}
        <div className="space-y-4 print:hidden">
          <Panel title="سودآوری این فاکتور" description="فروش در برابر بهای تمام‌شده">
            <div className="space-y-2 text-sm">
              <Row label="مبلغ فروش" value={formatMoney(sale.amount)} />
              <Row label="بهای تمام‌شده" value={formatMoney(sale.cost)} />
              <div className="flex justify-between border-t border-slate-100 pt-2 font-semibold">
                <span className="text-slate-700">سود ناخالص</span>
                <span
                  className={cn(
                    "tabular-nums",
                    profit >= 0 ? "text-emerald-600" : "text-rose-600",
                  )}
                >
                  {formatMoney(profit)}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-teal-600"
                  style={{ width: `${Math.max(0, Math.min(100, margin))}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">
                حاشیه سود {formatNumber(Math.round(margin))}٪
              </p>
            </div>
          </Panel>

          <Panel title="پرداخت" description="وضعیت تسویه فاکتور">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <CreditCard className="size-5" />
              </span>
              <div>
                <p className="text-sm font-medium text-slate-800">
                  {paymentStatusLabels[sale.paymentStatus]}
                </p>
                <p className="text-xs text-slate-500">
                  {sale.paymentStatus === "paid"
                    ? "کامل تسویه شده"
                    : sale.paymentStatus === "partial"
                      ? "بخشی از مبلغ دریافت شده"
                      : sale.paymentStatus === "credit"
                        ? "فروش نسیه — در حساب مشتری ثبت شده"
                        : "در انتظار پرداخت مشتری"}
                </p>
              </div>
            </div>
          </Panel>

          {shipment && (
            <Panel title="وضعیت ارسال" description="مسیر سفارش تا دست مشتری">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <MapPin className="size-4 text-slate-400" />
                  {shipment.city} · {carrierLabels[shipment.carrier]}
                </div>
                {shipment.trackingCode && (
                  <div className="rounded-lg bg-slate-50 px-3 py-2">
                    <p className="text-xs text-slate-500">کد رهگیری</p>
                    <p className="font-mono text-sm text-slate-800">
                      {shipment.trackingCode}
                    </p>
                  </div>
                )}
                <ol className="space-y-2">
                  {fulfillmentFlow.map((step) => {
                    const currentIndex = fulfillmentFlow.indexOf(
                      shipment.status,
                    );
                    const stepIndex = fulfillmentFlow.indexOf(step);
                    const done = stepIndex <= currentIndex;
                    return (
                      <li
                        key={step}
                        className="flex items-center gap-2.5 text-sm"
                      >
                        <span
                          className={cn(
                            "inline-flex size-6 items-center justify-center rounded-full text-[11px]",
                            done
                              ? "bg-teal-700 text-white"
                              : "bg-slate-100 text-slate-400",
                          )}
                        >
                          {done ? <CheckCircle2 className="size-3.5" /> : "•"}
                        </span>
                        <span
                          className={
                            done ? "text-slate-800" : "text-slate-400"
                          }
                        >
                          {shipmentStatusLabels[step]}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </Panel>
          )}

          {relatedReturns.length > 0 && (
            <Panel title="مرجوعی‌های این فاکتور" bodyClassName="p-0">
              <ul className="divide-y divide-slate-100">
                {relatedReturns.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between px-4 py-2.5 text-sm"
                  >
                    <span>
                      <span className="block font-medium text-slate-800">
                        {item.refNo}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {item.reason}
                      </span>
                    </span>
                    <span className="tabular-nums text-rose-600">
                      −{formatMoney(item.amount, false)}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex justify-between">
      <span className={muted ? "text-slate-400" : "text-slate-600"}>
        {label}
      </span>
      <span
        className={cn("tabular-nums", muted ? "text-slate-400" : "text-slate-800")}
      >
        {value}
      </span>
    </div>
  );
}
