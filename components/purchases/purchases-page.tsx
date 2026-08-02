"use client";

import { useMemo, useState } from "react";
import {
  Eye,
  Plus,
  Search,
  ShoppingBag,
  Wallet,
  Package,
  Clock3,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import {
  paymentMethodLabels,
  paymentStatusLabels,
  purchaseStatusLabels,
  purchases,
} from "@/lib/data/purchases";
import { suppliers } from "@/lib/data/suppliers";
import type { PaymentStatus, Purchase, PurchaseStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const paymentVariant: Record<PaymentStatus, "success" | "warning" | "info" | "muted"> = {
  paid: "success",
  partial: "warning",
  credit: "info",
  pending: "muted",
};

const statusVariant: Record<
  PurchaseStatus,
  "success" | "warning" | "danger" | "muted"
> = {
  received: "success",
  pending: "warning",
  partial_return: "danger",
  cancelled: "muted",
};

export function PurchasesPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [supplierId, setSupplierId] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "all">(
    "all",
  );
  const [status, setStatus] = useState<PurchaseStatus | "all">("all");
  const [selected, setSelected] = useState<Purchase | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return purchases
      .filter((purchase) => {
        if (locationId !== "all" && purchase.locationId !== locationId) {
          return false;
        }
        if (supplierId !== "all" && purchase.supplierId !== supplierId) {
          return false;
        }
        if (paymentStatus !== "all" && purchase.paymentStatus !== paymentStatus) {
          return false;
        }
        if (status !== "all" && purchase.status !== status) return false;
        if (!q) return true;
        return (
          purchase.refNo.toLowerCase().includes(q) ||
          purchase.supplier.toLowerCase().includes(q) ||
          purchase.note?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [locationId, supplierId, paymentStatus, status, query]);

  const stats = useMemo(() => {
    const total = filtered.reduce((sum, item) => sum + item.amount, 0);
    const paid = filtered.reduce((sum, item) => sum + item.paidAmount, 0);
    const pending = filtered.filter(
      (item) =>
        item.paymentStatus === "pending" ||
        item.paymentStatus === "credit" ||
        item.paymentStatus === "partial",
    ).length;
    const items = filtered.reduce((sum, item) => sum + item.itemCount, 0);
    return { count: filtered.length, total, paid, payable: total - paid, pending, items };
  }, [filtered]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="خریدها"
        description="ثبت و پیگیری خرید از تأمین‌کنندگان به‌تفکیک محل دریافت"
        actions={
          <>
            <HeaderButton href="/purchase-return" variant="secondary">
              مرجوعی خرید
            </HeaderButton>
            <HeaderButton href="/purchases/create">
              <Plus className="ml-1.5 size-4" />
              افزودن خرید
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
          title="مبلغ خرید"
          value={formatMoney(stats.total)}
          hint={`${formatNumber(stats.items)} قلم کالا`}
          icon={Package}
          accent="blue"
        />
        <StatCard
          title="پرداخت‌شده"
          value={formatMoney(stats.paid)}
          icon={Wallet}
          accent="slate"
        />
        <StatCard
          title="مانده پرداخت"
          value={formatMoney(stats.payable)}
          hint={`${formatNumber(stats.pending)} فاکتور باز`}
          icon={Clock3}
          accent="amber"
        />
      </div>

      <Panel title="فهرست خریدها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو مرجع، تأمین‌کننده..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه تأمین‌کنندگان</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.companyName}
              </option>
            ))}
          </select>
          <select
            value={paymentStatus}
            onChange={(e) =>
              setPaymentStatus(e.target.value as PaymentStatus | "all")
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
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as PurchaseStatus | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(Object.keys(purchaseStatusLabels) as PurchaseStatus[]).map(
              (key) => (
                <option key={key} value={key}>
                  {purchaseStatusLabels[key]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">مرجع</th>
                <th className="px-3 py-2.5 text-right font-medium">تأمین‌کننده</th>
                <th className="px-3 py-2.5 text-right font-medium">محل دریافت</th>
                <th className="px-3 py-2.5 text-right font-medium">اقلام</th>
                <th className="px-3 py-2.5 text-right font-medium">مبلغ</th>
                <th className="px-3 py-2.5 text-right font-medium">پرداخت‌شده</th>
                <th className="px-3 py-2.5 text-right font-medium">پرداخت</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((purchase) => (
                <tr key={purchase.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">
                      {purchase.refNo}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatJalaliShort(purchase.date)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {purchase.supplier}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(purchase.locationId)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(purchase.itemCount)}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(purchase.amount, false)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatMoney(purchase.paidAmount, false)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={paymentVariant[purchase.paymentStatus]}>
                      {paymentStatusLabels[purchase.paymentStatus]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={statusVariant[purchase.status]}>
                      {purchaseStatusLabels[purchase.status]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => setSelected(purchase)}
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
                    colSpan={9}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    با فیلتر فعلی خریدی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          نمایش {formatNumber(filtered.length)} خرید
          {locationId !== "all" &&
            ` · فیلتر محل: ${getLocationName(locationId)}`}
        </p>
      </Panel>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="جزئیات خرید"
        className="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <Info label="شماره مرجع" value={selected.refNo} />
              <Info label="تاریخ" value={formatJalaliShort(selected.date)} />
              <Info label="تأمین‌کننده" value={selected.supplier} />
              <Info
                label="محل دریافت"
                value={getLocationName(selected.locationId)}
              />
              <Info
                label="روش پرداخت"
                value={paymentMethodLabels[selected.paymentMethod]}
              />
              <Info
                label="وضعیت پرداخت"
                value={paymentStatusLabels[selected.paymentStatus]}
              />
              <Info label="مبلغ کل" value={formatMoney(selected.amount)} />
              <Info
                label="پرداخت‌شده"
                value={formatMoney(selected.paidAmount)}
              />
              <Info label="مالیات" value={formatMoney(selected.taxAmount)} />
              <Info
                label="تخفیف"
                value={formatMoney(selected.discountAmount)}
              />
            </div>
            {selected.note && (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-slate-600">
                {selected.note}
              </p>
            )}
            <div className="overflow-x-auto rounded-lg border border-slate-100">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">کالا</th>
                    <th className="px-3 py-2 text-right font-medium">تعداد</th>
                    <th className="px-3 py-2 text-right font-medium">فی</th>
                    <th className="px-3 py-2 text-right font-medium">جمع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selected.items.map((item) => (
                    <tr key={`${selected.id}-${item.sku}`}>
                      <td className="px-3 py-2">
                        <div className="font-medium text-slate-800">
                          {item.productName}
                        </div>
                        <div className="text-xs text-slate-400">{item.sku}</div>
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        {formatNumber(item.quantity)}
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        {formatMoney(item.unitCost, false)}
                      </td>
                      <td className="px-3 py-2 font-medium tabular-nums">
                        {formatMoney(item.quantity * item.unitCost, false)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-100 px-3 py-2">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 font-medium text-slate-800">{value}</p>
    </div>
  );
}
