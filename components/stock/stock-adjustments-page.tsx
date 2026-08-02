"use client";

import { useMemo, useState } from "react";
import {
  Eye,
  MinusCircle,
  Plus,
  PlusCircle,
  Search,
  ClipboardList,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import {
  stockAdjustmentReasonLabels,
  stockAdjustmentStatusLabels,
  stockAdjustmentTypeLabels,
  stockAdjustments,
} from "@/lib/data/stock-adjustments";
import type {
  StockAdjustment,
  StockAdjustmentReason,
  StockAdjustmentStatus,
  StockAdjustmentType,
} from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliDateTime,
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const typeVariant: Record<StockAdjustmentType, "success" | "danger"> = {
  increase: "success",
  decrease: "danger",
};

const statusVariant: Record<StockAdjustmentStatus, "warning" | "success"> = {
  pending: "warning",
  completed: "success",
};

export function StockAdjustmentsPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [type, setType] = useState<StockAdjustmentType | "all">("all");
  const [reason, setReason] = useState<StockAdjustmentReason | "all">("all");
  const [status, setStatus] = useState<StockAdjustmentStatus | "all">("all");
  const [selected, setSelected] = useState<StockAdjustment | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stockAdjustments
      .filter((adjustment) => {
        if (locationId !== "all" && adjustment.locationId !== locationId) {
          return false;
        }
        if (type !== "all" && adjustment.type !== type) return false;
        if (reason !== "all" && adjustment.reason !== reason) return false;
        if (status !== "all" && adjustment.status !== status) return false;
        if (!q) return true;
        return (
          adjustment.refNo.toLowerCase().includes(q) ||
          adjustment.createdBy.toLowerCase().includes(q) ||
          adjustment.note?.toLowerCase().includes(q) ||
          stockAdjustmentReasonLabels[adjustment.reason].includes(query.trim())
        );
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [locationId, type, reason, status, query]);

  const stats = useMemo(() => {
    const increases = filtered.filter((item) => item.type === "increase");
    const decreases = filtered.filter((item) => item.type === "decrease");
    const increaseValue = increases.reduce(
      (sum, item) => sum + item.approximateValue,
      0,
    );
    const decreaseValue = decreases.reduce(
      (sum, item) => sum + item.approximateValue,
      0,
    );
    const pending = filtered.filter((item) => item.status === "pending").length;
    return {
      count: filtered.length,
      increaseValue,
      decreaseValue,
      net: increaseValue - decreaseValue,
      pending,
    };
  }, [filtered]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="تعدیل موجودی"
        description="ثبت کسری، اضافی، ضایعات و اصلاح موجودی به‌تفکیک شعبه"
        actions={
          <HeaderButton href="/stock-adjustments/create">
            <Plus className="ml-1.5 size-4" />
            افزودن تعدیل
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="تعداد تعدیل"
          value={formatNumber(stats.count)}
          hint={`${formatNumber(stats.pending)} در انتظار تأیید`}
          icon={ClipboardList}
          accent="teal"
        />
        <StatCard
          title="جمع افزایش"
          value={formatMoney(stats.increaseValue)}
          icon={PlusCircle}
          accent="blue"
        />
        <StatCard
          title="جمع کاهش"
          value={formatMoney(stats.decreaseValue)}
          icon={MinusCircle}
          accent="amber"
        />
        <StatCard
          title="خالص اثر"
          value={formatMoney(stats.net)}
          icon={ClipboardList}
          accent="slate"
        />
      </div>

      <Panel title="فهرست تعدیل‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو مرجع، دلیل، ثبت‌کننده..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value as StockAdjustmentType | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه انواع</option>
            <option value="increase">افزایش</option>
            <option value="decrease">کاهش</option>
          </select>
          <select
            value={reason}
            onChange={(e) =>
              setReason(e.target.value as StockAdjustmentReason | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه دلایل</option>
            {(
              Object.keys(stockAdjustmentReasonLabels) as StockAdjustmentReason[]
            ).map((key) => (
              <option key={key} value={key}>
                {stockAdjustmentReasonLabels[key]}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as StockAdjustmentStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(
              Object.keys(stockAdjustmentStatusLabels) as StockAdjustmentStatus[]
            ).map((key) => (
              <option key={key} value={key}>
                {stockAdjustmentStatusLabels[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">مرجع</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">نوع</th>
                <th className="px-3 py-2.5 text-right font-medium">دلیل</th>
                <th className="px-3 py-2.5 text-right font-medium">اقلام</th>
                <th className="px-3 py-2.5 text-right font-medium">مبلغ تقریبی</th>
                <th className="px-3 py-2.5 text-right font-medium">ثبت‌کننده</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((adjustment) => (
                <tr key={adjustment.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">
                      {adjustment.refNo}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatJalaliShort(adjustment.date)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {getLocationName(adjustment.locationId)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={typeVariant[adjustment.type]}>
                      {stockAdjustmentTypeLabels[adjustment.type]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {stockAdjustmentReasonLabels[adjustment.reason]}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(adjustment.itemCount)}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(adjustment.approximateValue, false)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {adjustment.createdBy}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={statusVariant[adjustment.status]}>
                      {stockAdjustmentStatusLabels[adjustment.status]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => setSelected(adjustment)}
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
                    با فیلتر فعلی تعدیلی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          نمایش {formatNumber(filtered.length)} تعدیل
          {locationId !== "all" &&
            ` · فیلتر محل: ${getLocationName(locationId)}`}
        </p>
      </Panel>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="جزئیات تعدیل موجودی"
        className="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <Info label="شماره مرجع" value={selected.refNo} />
              <Info
                label="تاریخ"
                value={formatJalaliDateTime(selected.date)}
              />
              <Info
                label="محل"
                value={getLocationName(selected.locationId)}
              />
              <Info
                label="نوع"
                value={stockAdjustmentTypeLabels[selected.type]}
              />
              <Info
                label="دلیل"
                value={stockAdjustmentReasonLabels[selected.reason]}
              />
              <Info
                label="وضعیت"
                value={stockAdjustmentStatusLabels[selected.status]}
              />
              <Info label="ثبت‌کننده" value={selected.createdBy} />
              <Info
                label="مبلغ تقریبی"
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
