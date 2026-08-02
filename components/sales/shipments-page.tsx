"use client";

import { useMemo, useState } from "react";
import { Package, Search, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import {
  carrierLabels,
  shipmentStatusLabels,
  shipments,
} from "@/lib/data/sale-extras";
import type { ShipmentStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant: Record<
  ShipmentStatus,
  "muted" | "warning" | "info" | "success"
> = {
  queued: "muted",
  preparing: "warning",
  shipped: "info",
  delivered: "success",
};

export function ShipmentsPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ShipmentStatus | "all">("all");
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shipments.filter((item) => {
      if (
        locationId !== "all" &&
        item.fulfillmentLocationId !== locationId
      ) {
        return false;
      }
      if (status !== "all" && item.status !== status) return false;
      if (!q) return true;
      return (
        item.orderNo.toLowerCase().includes(q) ||
        item.saleInvoiceNo.toLowerCase().includes(q) ||
        item.customer.toLowerCase().includes(q) ||
        item.trackingCode?.toLowerCase().includes(q)
      );
    });
  }, [locationId, status, query]);

  const stats = useMemo(() => {
    const open = filtered.filter((item) => item.status !== "delivered").length;
    const shipped = filtered.filter((item) => item.status === "shipped").length;
    const total = filtered.reduce((sum, item) => sum + item.amount, 0);
    return { count: filtered.length, open, shipped, total };
  }, [filtered]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="محموله‌ها"
        description="پیگیری سفارش‌های فروشگاه آنلاین تا تحویل"
        actions={
          <HeaderButton href="/sells" variant="secondary">
            بازگشت به فروش‌ها
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="کل محموله‌ها"
          value={formatNumber(stats.count)}
          icon={Package}
          accent="teal"
        />
        <StatCard
          title="باز / در جریان"
          value={formatNumber(stats.open)}
          icon={Truck}
          accent="amber"
        />
        <StatCard
          title="ارسال‌شده"
          value={formatNumber(stats.shipped)}
          icon={Truck}
          accent="blue"
        />
        <StatCard
          title="ارزش محموله‌ها"
          value={formatMoney(stats.total)}
          icon={Package}
          accent="slate"
        />
      </div>

      <Panel title="فهرست محموله‌های آنلاین" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو سفارش، فاکتور، رهگیری..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ShipmentStatus | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(Object.keys(shipmentStatusLabels) as ShipmentStatus[]).map(
              (key) => (
                <option key={key} value={key}>
                  {shipmentStatusLabels[key]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">سفارش سایت</th>
                <th className="px-3 py-2.5 text-right font-medium">فاکتور</th>
                <th className="px-3 py-2.5 text-right font-medium">مشتری</th>
                <th className="px-3 py-2.5 text-right font-medium">
                  انبار fulfillment
                </th>
                <th className="px-3 py-2.5 text-right font-medium">حامل</th>
                <th className="px-3 py-2.5 text-right font-medium">رهگیری</th>
                <th className="px-3 py-2.5 text-right font-medium">مبلغ</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">
                      {item.orderNo}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatJalaliShort(item.date)} · {item.city}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {item.saleInvoiceNo}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">{item.customer}</td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(item.fulfillmentLocationId)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant="muted">{carrierLabels[item.carrier]}</Badge>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-600">
                    {item.trackingCode ?? "—"}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums">
                    {formatMoney(item.amount, false)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={statusVariant[item.status]}>
                      {shipmentStatusLabels[item.status]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    {item.status !== "delivered" && (
                      <button
                        type="button"
                        onClick={() => {
                          setToast(
                            `وضعیت ${item.orderNo} یک مرحله جلو رفت (دمو)`,
                          );
                          window.setTimeout(() => setToast(null), 2200);
                        }}
                        className="text-xs font-medium text-teal-700 hover:underline"
                      >
                        مرحله بعد
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    محموله‌ای یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
