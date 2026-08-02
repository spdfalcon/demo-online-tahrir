"use client";

import { useMemo, useState } from "react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { ProductThumb } from "@/components/products/product-thumb";
import { products } from "@/lib/data/products";
import { formatMoney, formatNumber } from "@/lib/utils/format";

export function UpdatePricePage() {
  const [selected, setSelected] = useState<string[]>(
    products.slice(0, 6).map((p) => p.id),
  );
  const [mode, setMode] = useState<"percent" | "amount">("percent");
  const [value, setValue] = useState(10);
  const [toast, setToast] = useState<string | null>(null);

  const rows = useMemo(() => {
    return products
      .filter((product) => selected.includes(product.id))
      .map((product) => {
        const next =
          mode === "percent"
            ? Math.round(product.sellPrice * (1 + value / 100))
            : product.sellPrice + value;
        return { product, next: Math.max(0, next) };
      });
  }, [selected, mode, value]);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="بروزرسانی قیمت"
        description="افزایش یا کاهش دسته‌ای قیمت فروش کالاهای انتخاب‌شده"
        actions={
          <HeaderButton href="/products" variant="secondary">
            بازگشت
          </HeaderButton>
        }
      />

      <Panel title="تنظیمات تغییر قیمت" bodyClassName="space-y-3">
        <div className="flex flex-wrap gap-2">
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as "percent" | "amount")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="percent">درصدی</option>
            <option value="amount">مبلغ ثابت (تومان)</option>
          </select>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(Number(e.target.value) || 0)}
            className="h-9 w-36 rounded-lg border border-slate-200 px-3 text-sm"
          />
          <HeaderButton
            onClick={() => {
              setToast(
                `قیمت ${formatNumber(rows.length)} کالا بروزرسانی شد (دمو)`,
              );
              window.setTimeout(() => setToast(null), 2200);
            }}
          >
            اعمال روی انتخاب‌شده‌ها
          </HeaderButton>
        </div>
        <p className="text-xs text-slate-500">
          {formatNumber(selected.length)} کالا انتخاب شده است.
        </p>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="انتخاب کالاها" bodyClassName="max-h-[28rem] overflow-y-auto p-0">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2 text-right font-medium">انتخاب</th>
                <th className="px-3 py-2 text-right font-medium">کالا</th>
                <th className="px-3 py-2 text-right font-medium">قیمت فعلی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={selected.includes(product.id)}
                      onChange={() => toggle(product.id)}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <ProductThumb product={product} />
                      <div>
                        <div className="font-medium text-slate-800">
                          {product.name}
                        </div>
                        <div className="text-xs text-slate-400">{product.sku}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {formatMoney(product.sellPrice, false)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel title="پیش‌نمایش قیمت جدید" bodyClassName="overflow-x-auto p-0">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کالا</th>
                <th className="px-3 py-2.5 text-right font-medium">قبلی</th>
                <th className="px-3 py-2.5 text-right font-medium">جدید</th>
                <th className="px-3 py-2.5 text-right font-medium">اختلاف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ product, next }) => (
                <tr key={product.id}>
                  <td className="px-3 py-2.5 text-slate-800">{product.name}</td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-600">
                    {formatMoney(product.sellPrice, false)}
                  </td>
                  <td className="px-3 py-2.5 font-semibold tabular-nums text-teal-800">
                    {formatMoney(next, false)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatMoney(next - product.sellPrice, false)}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-10 text-center text-slate-500">
                    کالایی انتخاب نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Panel>
      </div>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
