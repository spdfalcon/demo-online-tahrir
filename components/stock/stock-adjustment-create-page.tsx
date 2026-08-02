"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import {
  stockAdjustmentReasonLabels,
  stockAdjustmentTypeLabels,
} from "@/lib/data/stock-adjustments";
import { locations } from "@/lib/data/locations";
import { products } from "@/lib/data/products";
import type {
  LocationId,
  StockAdjustmentReason,
  StockAdjustmentType,
} from "@/lib/types";
import { formatMoney, formatNumber } from "@/lib/utils/format";

type Line = {
  id: string;
  productId: string;
  quantity: number;
};

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function StockAdjustmentCreatePage() {
  const [locationId, setLocationId] = useState<LocationId>("LOC-VN");
  const [type, setType] = useState<StockAdjustmentType>("decrease");
  const [reason, setReason] =
    useState<StockAdjustmentReason>("count_shortage");
  const [createdBy, setCreatedBy] = useState("مینا صالحی");
  const [note, setNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([
    { id: "l1", productId: products[0]?.id ?? "", quantity: 2 },
  ]);

  const enriched = useMemo(
    () =>
      lines.map((line) => {
        const product = products.find((item) => item.id === line.productId);
        const unitCost = product?.purchasePrice ?? 0;
        return {
          ...line,
          unitCost,
          available: product?.stock[locationId] ?? 0,
          lineTotal: line.quantity * unitCost,
        };
      }),
    [lines, locationId],
  );

  const totalQuantity = enriched.reduce((sum, line) => sum + line.quantity, 0);
  const approximateValue = enriched.reduce(
    (sum, line) => sum + line.lineTotal,
    0,
  );

  const updateLine = (id: string, patch: Partial<Line>) => {
    setLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    );
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (lines.length === 0) return;
    setToast("تعدیل موجودی ثبت شد (نمایش دمو)");
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="افزودن تعدیل موجودی"
        description="ثبت افزایش یا کاهش موجودی با دلیل مشخص"
        actions={
          <HeaderButton href="/stock-adjustments" variant="secondary">
            بازگشت به فهرست
          </HeaderButton>
        }
      />

      <form onSubmit={onSubmit} className="space-y-4">
        <Panel title="اطلاعات تعدیل">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                محل کسب‌وکار
              </span>
              <select
                className={field}
                value={locationId}
                onChange={(e) => setLocationId(e.target.value as LocationId)}
              >
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                نوع تعدیل
              </span>
              <select
                className={field}
                value={type}
                onChange={(e) =>
                  setType(e.target.value as StockAdjustmentType)
                }
              >
                {(
                  Object.keys(stockAdjustmentTypeLabels) as StockAdjustmentType[]
                ).map((key) => (
                  <option key={key} value={key}>
                    {stockAdjustmentTypeLabels[key]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                دلیل
              </span>
              <select
                className={field}
                value={reason}
                onChange={(e) =>
                  setReason(e.target.value as StockAdjustmentReason)
                }
              >
                {(
                  Object.keys(
                    stockAdjustmentReasonLabels,
                  ) as StockAdjustmentReason[]
                ).map((key) => (
                  <option key={key} value={key}>
                    {stockAdjustmentReasonLabels[key]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                تاریخ
              </span>
              <input className={field} type="date" defaultValue="2026-08-02" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                ثبت‌کننده
              </span>
              <input
                className={field}
                value={createdBy}
                onChange={(e) => setCreatedBy(e.target.value)}
                required
              />
            </label>
            <label className="block text-sm md:col-span-2 xl:col-span-3">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                یادداشت
              </span>
              <input
                className={field}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="توضیح کوتاه درباره علت تعدیل"
              />
            </label>
          </div>
        </Panel>

        <Panel
          title="اقلام تعدیل"
          action={
            <button
              type="button"
              onClick={() =>
                setLines((prev) => [
                  ...prev,
                  {
                    id: `l-${Date.now()}`,
                    productId: products[0]?.id ?? "",
                    quantity: 1,
                  },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
            >
              <Plus className="size-3.5" />
              افزودن قلم
            </button>
          }
          bodyClassName="overflow-x-auto p-0"
        >
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کالا</th>
                <th className="px-3 py-2.5 text-right font-medium">
                  موجودی فعلی
                </th>
                <th className="px-3 py-2.5 text-right font-medium">تعداد</th>
                <th className="px-3 py-2.5 text-right font-medium">فی</th>
                <th className="px-3 py-2.5 text-right font-medium">جمع</th>
                <th className="px-3 py-2.5 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enriched.map((line) => (
                <tr key={line.id}>
                  <td className="px-3 py-2">
                    <select
                      className={field}
                      value={line.productId}
                      onChange={(e) =>
                        updateLine(line.id, { productId: e.target.value })
                      }
                    >
                      {products
                        .filter((product) => product.status === "active")
                        .map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name}
                          </option>
                        ))}
                    </select>
                  </td>
                  <td className="px-3 py-2 tabular-nums text-slate-600">
                    {formatNumber(line.available)}
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={1}
                      className={field}
                      value={line.quantity}
                      onChange={(e) =>
                        updateLine(line.id, {
                          quantity: Number(e.target.value) || 1,
                        })
                      }
                    />
                  </td>
                  <td className="px-3 py-2 tabular-nums text-slate-700">
                    {formatMoney(line.unitCost, false)}
                  </td>
                  <td className="px-3 py-2 font-medium tabular-nums text-slate-800">
                    {formatMoney(line.lineTotal, false)}
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() =>
                        setLines((prev) =>
                          prev.filter((item) => item.id !== line.id),
                        )
                      }
                      className="inline-flex size-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50"
                      aria-label="حذف قلم"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel title="جمع‌بندی">
          <div className="space-y-2 text-sm">
            <Row
              label="نوع"
              value={stockAdjustmentTypeLabels[type]}
            />
            <Row
              label="دلیل"
              value={stockAdjustmentReasonLabels[reason]}
            />
            <Row label="تعداد اقلام" value={formatNumber(lines.length)} />
            <Row label="مجموع واحد" value={formatNumber(totalQuantity)} />
            <div className="border-t border-slate-100 pt-2">
              <Row
                label="مبلغ تقریبی"
                value={formatMoney(approximateValue)}
                strong
              />
            </div>
          </div>
        </Panel>

        <div className="flex flex-wrap justify-end gap-2">
          <HeaderButton href="/stock-adjustments" variant="secondary">
            انصراف
          </HeaderButton>
          <HeaderButton type="submit">ثبت تعدیل</HeaderButton>
        </div>
      </form>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span
        className={
          strong
            ? "text-base font-semibold tabular-nums text-slate-900"
            : "tabular-nums text-slate-800"
        }
      >
        {value}
      </span>
    </div>
  );
}
