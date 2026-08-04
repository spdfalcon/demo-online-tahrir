"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Eye,
  Package,
  Plus,
  Search,
  Truck,
  Clock3,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName, locations } from "@/lib/data/locations";
import { stockTransferStatusLabels } from "@/lib/data/stock-transfers";
import { useDemoStore } from "@/lib/demo/store";
import { useToast } from "@/lib/demo/toast";
import type { StockTransfer, StockTransferStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliDateTime,
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant: Record<
  StockTransferStatus,
  "warning" | "info" | "success" | "muted"
> = {
  pending: "warning",
  in_transit: "info",
  received: "success",
  cancelled: "muted",
};

export function StockTransfersPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StockTransferStatus | "all">("all");
  const [fromId, setFromId] = useState("all");
  const [toId, setToId] = useState("all");
  const [selected, setSelected] = useState<StockTransfer | null>(null);
  const { stockTransfers, updateTransfer } = useDemoStore();
  const toast = useToast();

  /** مرحلهٔ بعدی حواله؛ رسیدن به «تحویل شد» موجودی را واقعاً جابه‌جا می‌کند */
  const nextStatus = (current: StockTransferStatus): StockTransferStatus | null =>
    current === "pending"
      ? "in_transit"
      : current === "in_transit"
        ? "received"
        : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stockTransfers
      .filter((transfer) => {
        if (
          locationId !== "all" &&
          transfer.fromLocationId !== locationId &&
          transfer.toLocationId !== locationId
        ) {
          return false;
        }
        if (status !== "all" && transfer.status !== status) return false;
        if (fromId !== "all" && transfer.fromLocationId !== fromId) return false;
        if (toId !== "all" && transfer.toLocationId !== toId) return false;
        if (!q) return true;
        return (
          transfer.refNo.toLowerCase().includes(q) ||
          transfer.createdBy.toLowerCase().includes(q) ||
          transfer.note?.toLowerCase().includes(q) ||
          getLocationName(transfer.fromLocationId).includes(query.trim()) ||
          getLocationName(transfer.toLocationId).includes(query.trim())
        );
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [stockTransfers, locationId, status, fromId, toId, query]);

  const stats = useMemo(() => {
    const pending = filtered.filter((item) => item.status === "pending").length;
    const inTransit = filtered.filter(
      (item) => item.status === "in_transit",
    ).length;
    const received = filtered.filter(
      (item) => item.status === "received",
    ).length;
    const units = filtered.reduce((sum, item) => sum + item.totalQuantity, 0);
    return { count: filtered.length, pending, inTransit, received, units };
  }, [filtered]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="انتقال موجودی"
        description="جابه‌جایی کالا بین انبار مرکزی، شعب و فروشگاه آنلاین"
        actions={
          <HeaderButton href="/stock-transfers/create">
            <Plus className="ml-1.5 size-4" />
            افزودن انتقال
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="کل حواله‌ها"
          value={formatNumber(stats.count)}
          hint={`${formatNumber(stats.units)} واحد کالا`}
          icon={ArrowLeftRight}
          accent="teal"
        />
        <StatCard
          title="در انتظار"
          value={formatNumber(stats.pending)}
          icon={Clock3}
          accent="amber"
        />
        <StatCard
          title="در مسیر"
          value={formatNumber(stats.inTransit)}
          icon={Truck}
          accent="blue"
        />
        <StatCard
          title="دریافت‌شده"
          value={formatNumber(stats.received)}
          icon={Package}
          accent="slate"
        />
      </div>

      <Panel title="فهرست انتقال‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو مرجع، مسئول، محل..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه مبدأها</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
          <select
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه مقصدها</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as StockTransferStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(Object.keys(stockTransferStatusLabels) as StockTransferStatus[]).map(
              (key) => (
                <option key={key} value={key}>
                  {stockTransferStatusLabels[key]}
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
                <th className="px-3 py-2.5 text-right font-medium">مبدأ</th>
                <th className="px-3 py-2.5 text-right font-medium">مقصد</th>
                <th className="px-3 py-2.5 text-right font-medium">اقلام</th>
                <th className="px-3 py-2.5 text-right font-medium">مقدار</th>
                <th className="px-3 py-2.5 text-right font-medium">ارزش تقریبی</th>
                <th className="px-3 py-2.5 text-right font-medium">مسئول</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((transfer) => (
                <tr key={transfer.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">
                      {transfer.refNo}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatJalaliShort(transfer.date)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {getLocationName(transfer.fromLocationId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {getLocationName(transfer.toLocationId)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(transfer.itemCount)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(transfer.totalQuantity)}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(transfer.approximateValue, false)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {transfer.createdBy}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={statusVariant[transfer.status]}>
                      {stockTransferStatusLabels[transfer.status]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => setSelected(transfer)}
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
                    با فیلتر فعلی انتقالی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          نمایش {formatNumber(filtered.length)} حواله انتقال
          {locationId !== "all" &&
            ` · مرتبط با ${getLocationName(locationId)}`}
        </p>
      </Panel>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="جزئیات انتقال موجودی"
        className="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <Info label="شماره مرجع" value={selected.refNo} />
              <Info label="تاریخ ثبت" value={formatJalaliDateTime(selected.date)} />
              <Info
                label="مبدأ"
                value={getLocationName(selected.fromLocationId)}
              />
              <Info
                label="مقصد"
                value={getLocationName(selected.toLocationId)}
              />
              <Info
                label="وضعیت"
                value={stockTransferStatusLabels[selected.status]}
              />
              <Info label="ثبت‌کننده" value={selected.createdBy} />
              {selected.shippedAt && (
                <Info
                  label="زمان ارسال"
                  value={formatJalaliDateTime(selected.shippedAt)}
                />
              )}
              {selected.receivedAt && (
                <Info
                  label="زمان دریافت"
                  value={formatJalaliDateTime(selected.receivedAt)}
                />
              )}
              {selected.receivedBy && (
                <Info label="تحویل‌گیرنده" value={selected.receivedBy} />
              )}
              <Info
                label="ارزش تقریبی"
                value={formatMoney(selected.approximateValue)}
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

            {nextStatus(selected.status) && (
              <button
                type="button"
                onClick={() => {
                  const next = nextStatus(selected.status)!;
                  updateTransfer(selected.id, {
                    status: next,
                    ...(next === "received"
                      ? { receivedAt: new Date().toISOString() }
                      : { shippedAt: new Date().toISOString() }),
                  });
                  toast.success(
                    `حواله ${selected.refNo} به «${stockTransferStatusLabels[next]}» رفت`,
                    next === "received"
                      ? `موجودی از ${getLocationName(selected.fromLocationId)} به ${getLocationName(selected.toLocationId)} منتقل شد`
                      : undefined,
                  );
                  setSelected({ ...selected, status: next });
                }}
                className="h-11 w-full rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800"
              >
                {selected.status === "pending"
                  ? "ارسال حواله به مقصد"
                  : "تأیید دریافت و انتقال موجودی"}
              </button>
            )}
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
