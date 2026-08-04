"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Eye,
  Plus,
  Search,
  ShoppingBag,
  Truck,
  Wallet,
  Store,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import { getLocationName } from "@/lib/data/locations";
import {
  paymentStatusLabels,
  shipmentStatusLabels,
  shipmentStatusVariant,
} from "@/lib/data/sale-extras";
import type { Channel, PaymentStatus, Sale } from "@/lib/types";
import { useDemoStore } from "@/lib/demo/store";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const paymentVariant: Record<
  PaymentStatus,
  "success" | "warning" | "info" | "muted"
> = {
  paid: "success",
  partial: "warning",
  credit: "info",
  pending: "muted",
};


export function SellsPage() {
  const { locationId, channel } = useWorkspace();
  const [query, setQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | "all">(
    "all",
  );
  const [selected, setSelected] = useState<Sale | null>(null);
  const { sales } = useDemoStore();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sales
      .filter((sale) => {
        if (locationId !== "all" && sale.locationId !== locationId) return false;
        if (channel !== "all" && sale.channel !== channel) return false;
        if (paymentFilter !== "all" && sale.paymentStatus !== paymentFilter) {
          return false;
        }
        if (!q) return true;
        return (
          sale.invoiceNo.toLowerCase().includes(q) ||
          sale.customer.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [sales, locationId, channel, paymentFilter, query]);

  const stats = useMemo(() => {
    const total = filtered.reduce((sum, sale) => sum + sale.amount, 0);
    const online = filtered.filter((sale) => sale.channel === "online").length;
    const instore = filtered.filter((sale) => sale.channel === "instore").length;
    const openShip = filtered.filter(
      (sale) =>
        sale.shipmentStatus === "queued" ||
        sale.shipmentStatus === "preparing" ||
        sale.shipmentStatus === "shipped",
    ).length;
    return { count: filtered.length, total, online, instore, openShip };
  }, [filtered]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="فروش‌ها"
        description="فاکتورهای نهایی با تفکیک کانال آنلاین، حضوری و عمده"
        actions={
          <>
            <HeaderButton href="/shipments" variant="secondary">
              محموله‌ها
            </HeaderButton>
            <HeaderButton href="/sells/create">
              <Plus className="ml-1.5 size-4" />
              افزودن فروش
            </HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="تعداد فاکتور"
          value={formatNumber(stats.count)}
          icon={ShoppingBag}
          accent="teal"
        />
        <StatCard
          title="مبلغ فروش"
          value={formatMoney(stats.total)}
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          title="آنلاین / حضوری"
          value={`${formatNumber(stats.online)} / ${formatNumber(stats.instore)}`}
          icon={Store}
          accent="slate"
        />
        <StatCard
          title="محموله باز"
          value={formatNumber(stats.openShip)}
          hint="سفارش‌های آنلاین در جریان"
          icon={Truck}
          accent="amber"
        />
      </div>

      <Panel title="فهرست فروش‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو فاکتور یا مشتری..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={paymentFilter}
            onChange={(e) =>
              setPaymentFilter(e.target.value as PaymentStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه پرداخت‌ها</option>
            {(Object.keys(paymentStatusLabels) as PaymentStatus[]).map((key) => (
              <option key={key} value={key}>
                {paymentStatusLabels[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">فاکتور</th>
                <th className="px-3 py-2.5 text-right font-medium">مشتری</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">مبلغ</th>
                <th className="px-3 py-2.5 text-right font-medium">پرداخت</th>
                <th className="px-3 py-2.5 text-right font-medium">ارسال</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5">
                    <Link
                      href={`/sells/${sale.id}`}
                      className="font-medium text-teal-700 hover:underline"
                    >
                      {sale.invoiceNo}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {formatJalaliShort(sale.date)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">{sale.customer}</td>
                  <td className="px-3 py-2.5">
                    <ChannelBadge channel={sale.channel} />
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(sale.locationId)}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(sale.amount, false)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={paymentVariant[sale.paymentStatus]}>
                      {paymentStatusLabels[sale.paymentStatus]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    {sale.shipmentStatus ? (
                      <Badge variant={shipmentStatusVariant[sale.shipmentStatus]}>
                        {shipmentStatusLabels[sale.shipmentStatus]}
                      </Badge>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => setSelected(sale)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
                    >
                      <Eye className="size-3.5" />
                      جزئیات
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    با فیلتر فعلی فروشی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          نمایش {formatNumber(filtered.length)} فروش
        </p>
      </Panel>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="جزئیات فروش"
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <Info label="فاکتور" value={selected.invoiceNo} />
            <Info label="تاریخ" value={formatJalaliShort(selected.date)} />
            <Info label="مشتری" value={selected.customer} />
            <Info label="کانال" value={channelLabels[selected.channel as Channel]} />
            <Info label="محل" value={getLocationName(selected.locationId)} />
            <Info label="مبلغ" value={formatMoney(selected.amount)} />
            <Info label="بهای تمام‌شده" value={formatMoney(selected.cost)} />
            <Info
              label="سود تقریبی"
              value={formatMoney(selected.amount - selected.cost)}
            />
            <Info
              label="پرداخت"
              value={paymentStatusLabels[selected.paymentStatus]}
            />
            {selected.shipmentStatus && (
              <Info
                label="وضعیت ارسال"
                value={shipmentStatusLabels[selected.shipmentStatus]}
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-800">{value}</span>
    </div>
  );
}
