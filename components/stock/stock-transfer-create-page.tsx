"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { DEMO_TODAY } from "@/lib/data/home";
import { getLocationName, locations } from "@/lib/data/locations";
import { useDemoStore } from "@/lib/demo/store";
import { useToast } from "@/lib/demo/toast";
import type { LocationId, StockTransfer, StockTransferStatus } from "@/lib/types";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import { stockTransferStatusLabels } from "@/lib/data/stock-transfers";

type Line = {
  id: string;
  productId: string;
  quantity: number;
};

/** شناسه و شمارهٔ حواله بیرون از کامپوننت ساخته می‌شود تا رندر خالص بماند */
function newTransferId() {
  return `trf-${Date.now().toString(36)}`;
}

function newTransferRef() {
  return `TR-1405-${100 + Math.floor(Math.random() * 900)}`;
}

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function StockTransferCreatePage() {
  const store = useDemoStore();
  const toast = useToast();
  const router = useRouter();
  const { products } = store;

  const [fromLocationId, setFromLocationId] = useState<LocationId>("LOC-WH");
  const [toLocationId, setToLocationId] = useState<LocationId>("LOC-VN");
  const [status, setStatus] = useState<StockTransferStatus>("pending");
  const [createdBy, setCreatedBy] = useState("سارا نوری");
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<Line[]>([
    { id: "l1", productId: products[0]?.id ?? "", quantity: 20 },
  ]);

  const enriched = useMemo(
    () =>
      lines.map((line) => {
        const product = products.find((item) => item.id === line.productId);
        const unitCost = product?.purchasePrice ?? 0;
        return {
          ...line,
          name: product?.name ?? "—",
          sku: product?.sku ?? "—",
          unitCost,
          available: product?.stock[fromLocationId] ?? 0,
          lineTotal: line.quantity * unitCost,
        };
      }),
    [lines, fromLocationId, products],
  );

  const totalQuantity = enriched.reduce((sum, line) => sum + line.quantity, 0);
  const approximateValue = enriched.reduce(
    (sum, line) => sum + line.lineTotal,
    0,
  );
  const sameLocation = fromLocationId === toLocationId;

  const updateLine = (id: string, patch: Partial<Line>) => {
    setLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    );
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (sameLocation || lines.length === 0) return;

    const transfer: StockTransfer = {
      id: newTransferId(),
      refNo: newTransferRef(),
      date: DEMO_TODAY,
      fromLocationId,
      toLocationId,
      status,
      itemCount: enriched.length,
      totalQuantity,
      approximateValue,
      createdBy,
      note: note || undefined,
      items: enriched.map((line) => ({
        productId: line.productId,
        productName: line.name,
        sku: line.sku,
        quantity: line.quantity,
        unitCost: line.unitCost,
      })),
    };

    store.addTransfer(transfer);
    // اگر حواله همان لحظه «تحویل شد» ثبت شود، موجودی واقعاً جابه‌جا می‌شود
    if (status === "received") {
      store.updateTransfer(transfer.id, { status: "received" });
    }

    toast.success(
      `حواله ${transfer.refNo} ثبت شد`,
      `${getLocationName(fromLocationId)} → ${getLocationName(toLocationId)} · ${formatNumber(totalQuantity)} عدد`,
    );
    router.push("/stock-transfers");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="افزودن انتقال موجودی"
        description="ثبت حواله جابه‌جایی کالا بین محل‌های کسب‌وکار"
        actions={
          <HeaderButton href="/stock-transfers" variant="secondary">
            بازگشت به فهرست
          </HeaderButton>
        }
      />

      <form onSubmit={onSubmit} className="space-y-4">
        <Panel title="اطلاعات حواله">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                مبدأ
              </span>
              <select
                className={field}
                value={fromLocationId}
                onChange={(e) =>
                  setFromLocationId(e.target.value as LocationId)
                }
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
                مقصد
              </span>
              <select
                className={field}
                value={toLocationId}
                onChange={(e) => setToLocationId(e.target.value as LocationId)}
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
                وضعیت اولیه
              </span>
              <select
                className={field}
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as StockTransferStatus)
                }
              >
                {(
                  Object.keys(stockTransferStatusLabels) as StockTransferStatus[]
                )
                  .filter((key) => key !== "cancelled")
                  .map((key) => (
                    <option key={key} value={key}>
                      {stockTransferStatusLabels[key]}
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
                مسئول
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
                placeholder="مثلاً تکمیل موجودی شعبه ونک"
              />
            </label>
          </div>
          {sameLocation && (
            <p className="mt-3 text-xs text-rose-600">
              مبدأ و مقصد نمی‌توانند یکسان باشند.
            </p>
          )}
        </Panel>

        <Panel
          title="اقلام انتقال"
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
                  موجودی مبدأ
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
                      max={line.available || undefined}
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
            <Row label="تعداد اقلام" value={formatNumber(lines.length)} />
            <Row label="مجموع واحد" value={formatNumber(totalQuantity)} />
            <div className="border-t border-slate-100 pt-2">
              <Row
                label="ارزش تقریبی"
                value={formatMoney(approximateValue)}
                strong
              />
            </div>
          </div>
        </Panel>

        <div className="flex flex-wrap justify-end gap-2">
          <HeaderButton href="/stock-transfers" variant="secondary">
            انصراف
          </HeaderButton>
          <HeaderButton type="submit">ثبت انتقال</HeaderButton>
        </div>
      </form>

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
