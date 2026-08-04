"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  Building2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShoppingBag,
  Ticket,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import { crmTickets, crmTicketStatusLabels } from "@/lib/data/crm";
import { getCustomerGroupName } from "@/lib/data/customer-groups";
import { getLocationName } from "@/lib/data/locations";
import { paymentStatusLabels } from "@/lib/data/sale-extras";
import { useDemoStore } from "@/lib/demo/store";
import type { Channel } from "@/lib/types";
import {
  formatJalali,
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

/**
 * نام مشتری در فاکتورها به صورت متن آزاد ذخیره شده و گاهی نیم‌فاصله یا
 * فاصلهٔ اضافه دارد؛ برای تطبیق، نام‌ها را یکدست می‌کنیم.
 */
function normalizeName(value: string) {
  return value.replace(/‌/g, "").replace(/\s+/g, " ").trim();
}

export function CustomerDetailPage({ customerId }: { customerId: string }) {
  const store = useDemoStore();

  const customer = useMemo(
    () =>
      store.customers.find(
        (item) => item.id === customerId || item.contactCode === customerId,
      ),
    [store.customers, customerId],
  );

  const displayName = customer
    ? (customer.businessName ??
      `${customer.name} ${customer.lastName ?? ""}`.trim())
    : "";

  const invoices = useMemo(
    () =>
      customer
        ? store.sales.filter(
            (sale) => normalizeName(sale.customer) === normalizeName(displayName),
          )
        : [],
    [store.sales, customer, displayName],
  );

  const returns = useMemo(
    () =>
      customer
        ? store.saleReturns.filter(
            (item) => normalizeName(item.customer) === normalizeName(displayName),
          )
        : [],
    [store.saleReturns, customer, displayName],
  );

  const tickets = useMemo(
    () =>
      customer
        ? crmTickets.filter(
            (ticket) =>
              normalizeName(ticket.customerName) === normalizeName(displayName),
          )
        : [],
    [customer, displayName],
  );

  if (!customer) {
    return (
      <div className="space-y-4">
        <Link
          href="/contacts"
          className="inline-flex items-center gap-1 text-sm text-teal-700"
        >
          <ArrowRight className="size-4" />
          بازگشت به مخاطبین
        </Link>
        <EmptyState title="مخاطب پیدا نشد" />
      </div>
    );
  }

  const breakdown = customer.channelBreakdown ?? {};
  const breakdownTotal =
    (breakdown.online ?? 0) +
    (breakdown.instore ?? 0) +
    (breakdown.wholesale ?? 0);
  const lastOrder = invoices[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Link
            href="/contacts"
            className="mt-1 inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            aria-label="بازگشت"
          >
            <ArrowRight className="size-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-slate-900">
                {displayName}
              </h1>
              <Badge
                variant={customer.status === "active" ? "success" : "muted"}
              >
                {customer.status === "active" ? "فعال" : "غیرفعال"}
              </Badge>
              <Badge variant="muted">
                {getCustomerGroupName(customer.groupId)}
              </Badge>
              <ChannelBadge channel={customer.preferredChannel} />
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Phone className="size-3.5" />
                {customer.mobile}
              </span>
              {customer.email && (
                <span className="inline-flex items-center gap-1">
                  <Mail className="size-3.5" />
                  {customer.email}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" />
                {customer.city}
              </span>
              {customer.contactCode && (
                <span className="font-mono">{customer.contactCode}</span>
              )}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/sells/create"
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            فاکتور جدید
          </Link>
          <Link
            href="/crm/follow-ups"
            className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"
          >
            ثبت پیگیری
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="خرید تجمعی"
          value={formatMoney(customer.totalPurchase)}
          hint={`${formatNumber(customer.orderCount)} سفارش`}
          icon={ShoppingBag}
          accent="teal"
        />
        <StatCard
          title="مانده حساب"
          value={formatMoney(customer.balance)}
          hint={
            customer.creditLimit
              ? `سقف اعتبار ${formatMoney(customer.creditLimit)}`
              : "بدون سقف اعتبار"
          }
          icon={Wallet}
          accent={customer.balance > 0 ? "rose" : "slate"}
        />
        <StatCard
          title="مرجوعی‌ها"
          value={formatNumber(returns.length)}
          hint={formatMoney(
            returns.reduce((sum, item) => sum + item.amount, 0),
          )}
          icon={RotateCcw}
          accent="amber"
        />
        <StatCard
          title="آخرین خرید"
          value={lastOrder ? formatJalaliShort(lastOrder.date) : "—"}
          hint={lastOrder ? formatMoney(lastOrder.amount) : "بدون سابقه"}
          icon={Building2}
          accent="blue"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          <Panel title="سهم کانال‌ها" description="این مشتری از کجا خرید می‌کند">
            {breakdownTotal === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                تفکیک کانالی ثبت نشده است.
              </p>
            ) : (
              <div className="space-y-3">
                {(Object.keys(channelLabels) as Channel[]).map((key) => {
                  const value = breakdown[key] ?? 0;
                  const share = (value / breakdownTotal) * 100;
                  return (
                    <div key={key}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="text-slate-600">
                          {channelLabels[key]}
                        </span>
                        <span className="tabular-nums text-slate-800">
                          {formatMoney(value, false)}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={
                            key === "online"
                              ? "h-full rounded-full bg-blue-500"
                              : key === "instore"
                                ? "h-full rounded-full bg-emerald-500"
                                : "h-full rounded-full bg-amber-500"
                          }
                          style={{ width: `${share}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>

          <Panel title="اطلاعات پرونده">
            <dl className="space-y-2 text-sm">
              <Row label="نوع" value={customer.personType === "business" ? "حقوقی" : "حقیقی"} />
              <Row
                label="شعبه نزدیک"
                value={getLocationName(customer.nearestLocationId)}
              />
              <Row
                label="محل ثبت"
                value={getLocationName(customer.registeredLocationId)}
              />
              {customer.address && <Row label="نشانی" value={customer.address} />}
              {customer.taxCode && (
                <Row label="کد اقتصادی" value={customer.taxCode} />
              )}
              {customer.payTermType && (
                <Row
                  label="مهلت تسویه"
                  value={`${formatNumber(customer.payTermPeriod ?? 1)} ${customer.payTermType === "month" ? "ماه" : "روز"}`}
                />
              )}
              {customer.assignedTo && (
                <Row label="کارشناس" value={customer.assignedTo} />
              )}
              {customer.source && <Row label="منبع جذب" value={customer.source} />}
              <Row label="تاریخ عضویت" value={formatJalali(customer.createdAt)} />
            </dl>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel
            title="فاکتورهای این مشتری"
            description={`${formatNumber(invoices.length)} فاکتور در دادهٔ دمو`}
            bodyClassName="p-0"
          >
            {invoices.length === 0 ? (
              <EmptyState
                title="فاکتوری ثبت نشده"
                description="این مخاطب هنوز خریدی در بازهٔ دمو ندارد."
              />
            ) : (
              <div className="max-h-96 overflow-y-auto">
                <table className="w-full text-right text-sm">
                  <thead className="sticky top-0 bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">فاکتور</th>
                      <th className="px-4 py-2.5 font-medium">کانال</th>
                      <th className="px-4 py-2.5 font-medium">مبلغ</th>
                      <th className="px-4 py-2.5 font-medium">پرداخت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.map((sale) => (
                      <tr key={sale.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2.5">
                          <Link
                            href={`/sells/${sale.id}`}
                            className="font-medium text-teal-700 hover:underline"
                          >
                            {sale.invoiceNo}
                          </Link>
                          <div className="text-xs text-slate-500">
                            {formatJalaliShort(sale.date)} ·{" "}
                            {getLocationName(sale.locationId)}
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          <ChannelBadge channel={sale.channel} />
                        </td>
                        <td className="px-4 py-2.5 font-medium tabular-nums text-slate-800">
                          {formatMoney(sale.amount, false)}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-600">
                          {paymentStatusLabels[sale.paymentStatus]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          {tickets.length > 0 && (
            <Panel title="تیکت‌های پشتیبانی" bodyClassName="p-0">
              <ul className="divide-y divide-slate-100">
                {tickets.map((ticket) => (
                  <li
                    key={ticket.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                        <Ticket className="size-3.5 text-slate-400" />
                        {ticket.subject}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {ticket.category} · {ticket.assignee}
                      </span>
                    </span>
                    <Badge
                      variant={ticket.status === "open" ? "warning" : "muted"}
                    >
                      {crmTicketStatusLabels[ticket.status]}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {returns.length > 0 && (
            <Panel title="مرجوعی‌ها" bodyClassName="p-0">
              <ul className="divide-y divide-slate-100">
                {returns.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between px-4 py-2.5 text-sm"
                  >
                    <span>
                      <span className="block font-medium text-slate-800">
                        {item.refNo} · {item.saleInvoiceNo}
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

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-slate-500">{label}</dt>
      <dd className="text-left text-slate-800">{value}</dd>
    </div>
  );
}
