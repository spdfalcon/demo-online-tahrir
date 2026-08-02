"use client";

import { useMemo, useState } from "react";
import { Plus, RotateCcw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import { saleReturnStatusLabels, saleReturns } from "@/lib/data/sale-extras";
import { sales } from "@/lib/data/sales";
import type { SaleReturn } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant = {
  completed: "success",
  pending: "warning",
  rejected: "danger",
} as const;

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function SaleReturnsPage() {
  const { locationId, channel } = useWorkspace();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return saleReturns.filter((item) => {
      if (locationId !== "all" && item.locationId !== locationId) return false;
      if (channel !== "all" && item.channel !== channel) return false;
      if (!q) return true;
      return (
        item.refNo.toLowerCase().includes(q) ||
        item.saleInvoiceNo.toLowerCase().includes(q) ||
        item.customer.toLowerCase().includes(q) ||
        item.reason.includes(q)
      );
    });
  }, [locationId, channel, query]);

  const stats = useMemo(() => {
    const total = filtered.reduce((sum, item) => sum + item.amount, 0);
    const pending = filtered.filter((item) => item.status === "pending").length;
    return { count: filtered.length, total, pending };
  }, [filtered]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="مرجوعی فروش"
        description="برگشت کالا از مشتری با حفظ کانال و شعبه دریافت"
        actions={
          <>
            <HeaderButton href="/sells" variant="secondary">
              فروش‌ها
            </HeaderButton>
            <HeaderButton onClick={() => setOpen(true)}>
              <Plus className="ml-1.5 size-4" />
              ثبت مرجوعی
            </HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="تعداد"
          value={formatNumber(stats.count)}
          icon={RotateCcw}
          accent="teal"
        />
        <StatCard
          title="مبلغ مرجوعی"
          value={formatMoney(stats.total)}
          icon={RotateCcw}
          accent="amber"
        />
        <StatCard
          title="در بررسی"
          value={formatNumber(stats.pending)}
          icon={RotateCcw}
          accent="rose"
        />
      </div>

      <Panel title="فهرست مرجوعی‌ها" bodyClassName="space-y-4">
        <label className="relative block max-w-md">
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
          />
        </label>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">مرجع</th>
                <th className="px-3 py-2.5 text-right font-medium">فاکتور فروش</th>
                <th className="px-3 py-2.5 text-right font-medium">مشتری</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">محل دریافت</th>
                <th className="px-3 py-2.5 text-right font-medium">دلیل</th>
                <th className="px-3 py-2.5 text-right font-medium">مبلغ</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <ReturnRow key={item.id} item={item} />
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    مرجوعی‌ای یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="ثبت مرجوعی فروش"
      >
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
            setToast("مرجوعی فروش ثبت شد (دمو)");
            window.setTimeout(() => setToast(null), 2200);
          }}
        >
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              فاکتور فروش اصلی
            </span>
            <select className={field} required defaultValue="">
              <option value="" disabled>
                انتخاب فاکتور
              </option>
              {sales.slice(0, 12).map((sale) => (
                <option key={sale.id} value={sale.id}>
                  {sale.invoiceNo} · {sale.customer}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              مبلغ
            </span>
            <input type="number" min={1} className={field} required />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              دلیل
            </span>
            <textarea
              className="min-h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
              required
            />
          </label>
          <div className="flex justify-end gap-2">
            <HeaderButton variant="secondary" onClick={() => setOpen(false)}>
              انصراف
            </HeaderButton>
            <HeaderButton type="submit">ثبت</HeaderButton>
          </div>
        </form>
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function ReturnRow({ item }: { item: SaleReturn }) {
  return (
    <tr className="hover:bg-slate-50/80">
      <td className="px-3 py-2.5">
        <div className="font-medium text-slate-800">{item.refNo}</div>
        <div className="text-xs text-slate-500">
          {formatJalaliShort(item.date)}
        </div>
      </td>
      <td className="px-3 py-2.5 text-slate-700">{item.saleInvoiceNo}</td>
      <td className="px-3 py-2.5 text-slate-700">{item.customer}</td>
      <td className="px-3 py-2.5">
        <ChannelBadge channel={item.channel} />
      </td>
      <td className="px-3 py-2.5 text-slate-600">
        {getLocationName(item.locationId)}
      </td>
      <td className="max-w-xs px-3 py-2.5 text-slate-600">{item.reason}</td>
      <td className="px-3 py-2.5 font-medium tabular-nums">
        {formatMoney(item.amount, false)}
      </td>
      <td className="px-3 py-2.5">
        <Badge variant={statusVariant[item.status]}>
          {saleReturnStatusLabels[item.status]}
        </Badge>
      </td>
    </tr>
  );
}
