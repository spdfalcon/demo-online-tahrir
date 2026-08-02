"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { channelLabels } from "@/lib/data/channels";
import { customers } from "@/lib/data/customers";
import { locations } from "@/lib/data/locations";
import { products } from "@/lib/data/products";
import type { Channel, LocationId } from "@/lib/types";
import { formatMoney, formatNumber } from "@/lib/utils/format";

type Line = {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
};

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function SaleCreatePage({
  defaultStatus = "final",
}: {
  defaultStatus?: "final" | "draft" | "quotation";
}) {
  const [channel, setChannel] = useState<Channel>("online");
  const [locationId, setLocationId] = useState<LocationId>("LOC-ON");
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [discount, setDiscount] = useState(0);
  const [taxPercent, setTaxPercent] = useState(9);
  const [paidAmount, setPaidAmount] = useState(0);
  const [note, setNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([
    {
      id: "l1",
      productId: products[0]?.id ?? "",
      quantity: 2,
      unitPrice: products[0]?.sellPrice ?? 0,
    },
  ]);

  const titles = {
    final: "افزودن فروش",
    draft: "افزودن فاکتور پیش‌نویس",
    quotation: "افزودن فاکتور مظنه",
  } as const;

  const subtotal = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0),
    [lines],
  );
  const taxable = Math.max(0, subtotal - discount);
  const taxAmount = Math.round((taxable * taxPercent) / 100);
  const total = taxable + taxAmount;

  const locationOptions = locations.filter((location) =>
    channel === "online"
      ? location.id === "LOC-ON" || location.type === "store"
      : location.id !== "LOC-WH",
  );

  const updateLine = (id: string, patch: Partial<Line>) => {
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== id) return line;
        const next = { ...line, ...patch };
        if (patch.productId) {
          const product = products.find((item) => item.id === patch.productId);
          if (product) next.unitPrice = product.sellPrice;
        }
        return next;
      }),
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={titles[defaultStatus]}
        description="ثبت فاکتور فروش با انتخاب اجباری کانال و محل کسب‌وکار"
        actions={
          <HeaderButton href="/sells" variant="secondary">
            بازگشت به فروش‌ها
          </HeaderButton>
        }
      />

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          setToast("فروش با موفقیت ثبت شد (نمایش دمو)");
          window.setTimeout(() => setToast(null), 2200);
        }}
      >
        <Panel title="اطلاعات اصلی">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                کانال فروش *
              </span>
              <select
                className={field}
                value={channel}
                onChange={(e) => {
                  const next = e.target.value as Channel;
                  setChannel(next);
                  setLocationId(next === "online" ? "LOC-ON" : "LOC-VN");
                }}
                required
              >
                {(Object.keys(channelLabels) as Channel[]).map((key) => (
                  <option key={key} value={key}>
                    {channelLabels[key]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                محل / شعبه *
              </span>
              <select
                className={field}
                value={locationId}
                onChange={(e) => setLocationId(e.target.value as LocationId)}
                required
              >
                {locationOptions.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                مشتری
              </span>
              <select
                className={field}
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              >
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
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
          </div>
        </Panel>

        <Panel
          title="اقلام فروش"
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
                    unitPrice: products[0]?.sellPrice ?? 0,
                  },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700"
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
                <th className="px-3 py-2.5 text-right font-medium">تعداد</th>
                <th className="px-3 py-2.5 text-right font-medium">فی فروش</th>
                <th className="px-3 py-2.5 text-right font-medium">جمع</th>
                <th className="px-3 py-2.5 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lines.map((line) => (
                <tr key={line.id}>
                  <td className="px-3 py-2">
                    <select
                      className={field}
                      value={line.productId}
                      onChange={(e) =>
                        updateLine(line.id, { productId: e.target.value })
                      }
                    >
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name}
                        </option>
                      ))}
                    </select>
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
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      className={field}
                      value={line.unitPrice}
                      onChange={(e) =>
                        updateLine(line.id, {
                          unitPrice: Number(e.target.value) || 0,
                        })
                      }
                    />
                  </td>
                  <td className="px-3 py-2 font-medium tabular-nums">
                    {formatMoney(line.quantity * line.unitPrice, false)}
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
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <div className="grid gap-4 xl:grid-cols-2">
          <Panel title="تخفیف و پرداخت">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  تخفیف
                </span>
                <input
                  type="number"
                  min={0}
                  className={field}
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  مالیات ٪
                </span>
                <input
                  type="number"
                  min={0}
                  className={field}
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(Number(e.target.value) || 0)}
                />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  مبلغ دریافت‌شده
                </span>
                <input
                  type="number"
                  min={0}
                  className={field}
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(Number(e.target.value) || 0)}
                />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  یادداشت
                </span>
                <textarea
                  className="min-h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
            </div>
          </Panel>

          <Panel title="جمع‌بندی">
            <div className="space-y-2 text-sm">
              <Row label="جمع اقلام" value={formatMoney(subtotal)} />
              <Row label="تخفیف" value={formatMoney(discount)} />
              <Row
                label={`مالیات (٪${formatNumber(taxPercent)})`}
                value={formatMoney(taxAmount)}
              />
              <div className="border-t border-slate-100 pt-2">
                <Row label="مبلغ نهایی" value={formatMoney(total)} strong />
              </div>
              <Row label="دریافت الان" value={formatMoney(paidAmount)} />
              <Row
                label="مانده"
                value={formatMoney(Math.max(0, total - paidAmount))}
              />
            </div>
          </Panel>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <HeaderButton href="/sells" variant="secondary">
            انصراف
          </HeaderButton>
          <HeaderButton type="submit">
            {defaultStatus === "final"
              ? "ثبت فروش"
              : defaultStatus === "draft"
                ? "ذخیره پیش‌نویس"
                : "ثبت مظنه"}
          </HeaderButton>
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
