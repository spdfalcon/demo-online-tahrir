"use client";

import { useMemo, useState } from "react";
import { Plus, RotateCcw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import {
  purchaseReturnStatusLabels,
  purchaseReturns,
  purchases,
} from "@/lib/data/purchases";
import type { PurchaseReturn, PurchaseReturnStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant: Record<
  PurchaseReturnStatus,
  "success" | "warning" | "danger"
> = {
  completed: "success",
  pending: "warning",
  rejected: "danger",
};

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function PurchaseReturnsPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<PurchaseReturnStatus | "all">("all");
  const [openCreate, setOpenCreate] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return purchaseReturns
      .filter((item) => {
        if (locationId !== "all" && item.locationId !== locationId) return false;
        if (status !== "all" && item.status !== status) return false;
        if (!q) return true;
        return (
          item.refNo.toLowerCase().includes(q) ||
          item.purchaseRefNo.toLowerCase().includes(q) ||
          item.supplier.toLowerCase().includes(q) ||
          item.reason.includes(q)
        );
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [locationId, status, query]);

  const stats = useMemo(() => {
    const total = filtered.reduce((sum, item) => sum + item.amount, 0);
    const pending = filtered.filter((item) => item.status === "pending").length;
    const completed = filtered.filter(
      (item) => item.status === "completed",
    ).length;
    return { count: filtered.length, total, pending, completed };
  }, [filtered]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="مرجوعی خرید"
        description="ثبت برگشت کالا به تأمین‌کننده با اتصال به فاکتور خرید اصلی"
        actions={
          <>
            <HeaderButton href="/purchases" variant="secondary">
              فهرست خریدها
            </HeaderButton>
            <HeaderButton onClick={() => setOpenCreate(true)}>
              <Plus className="ml-1.5 size-4" />
              ثبت مرجوعی
            </HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="تعداد مرجوعی"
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
        <StatCard
          title="تکمیل‌شده"
          value={formatNumber(stats.completed)}
          icon={RotateCcw}
          accent="blue"
        />
      </div>

      <Panel title="فهرست مرجوعی‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو مرجع، تأمین‌کننده، دلیل..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as PurchaseReturnStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(
              Object.keys(purchaseReturnStatusLabels) as PurchaseReturnStatus[]
            ).map((key) => (
              <option key={key} value={key}>
                {purchaseReturnStatusLabels[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">مرجع مرجوعی</th>
                <th className="px-3 py-2.5 text-right font-medium">فاکتور خرید</th>
                <th className="px-3 py-2.5 text-right font-medium">تأمین‌کننده</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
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
                    colSpan={7}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    مرجوعی‌ای با فیلتر فعلی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        title="ثبت مرجوعی خرید"
        className="max-w-lg"
      >
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            setOpenCreate(false);
            setToast("مرجوعی خرید ثبت شد (نمایش دمو)");
            window.setTimeout(() => setToast(null), 2200);
          }}
        >
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              فاکتور خرید اصلی
            </span>
            <select className={field} required defaultValue="">
              <option value="" disabled>
                انتخاب فاکتور
              </option>
              {purchases.map((purchase) => (
                <option key={purchase.id} value={purchase.id}>
                  {purchase.refNo} · {purchase.supplier}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              مبلغ برگشتی (تومان)
            </span>
            <input className={field} type="number" min={1} required />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              دلیل مرجوعی
            </span>
            <textarea
              className="min-h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
              required
              placeholder="مثلاً کسری، آسیب بسته‌بندی، مغایرت مدل..."
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <HeaderButton
              variant="secondary"
              onClick={() => setOpenCreate(false)}
            >
              انصراف
            </HeaderButton>
            <HeaderButton type="submit">ثبت مرجوعی</HeaderButton>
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

function ReturnRow({ item }: { item: PurchaseReturn }) {
  return (
    <tr className="hover:bg-slate-50/80">
      <td className="px-3 py-2.5">
        <div className="font-medium text-slate-800">{item.refNo}</div>
        <div className="text-xs text-slate-500">
          {formatJalaliShort(item.date)}
        </div>
      </td>
      <td className="px-3 py-2.5 text-slate-700">{item.purchaseRefNo}</td>
      <td className="px-3 py-2.5 text-slate-700">{item.supplier}</td>
      <td className="px-3 py-2.5 text-slate-600">
        {getLocationName(item.locationId)}
      </td>
      <td className="max-w-xs px-3 py-2.5 text-slate-600">{item.reason}</td>
      <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
        {formatMoney(item.amount, false)}
      </td>
      <td className="px-3 py-2.5">
        <Badge variant={statusVariant[item.status]}>
          {purchaseReturnStatusLabels[item.status]}
        </Badge>
      </td>
    </tr>
  );
}
