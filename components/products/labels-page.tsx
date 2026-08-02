"use client";

import { useMemo, useState } from "react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { products } from "@/lib/data/products";
import { formatMoney, toPersianDigits } from "@/lib/utils/format";

export function LabelsPage() {
  const [selected, setSelected] = useState<string[]>(
    products.slice(0, 4).map((p) => p.id),
  );
  const [template, setTemplate] = useState<"small" | "shelf" | "promo">("shelf");
  const [toast, setToast] = useState<string | null>(null);

  const labels = useMemo(
    () => products.filter((product) => selected.includes(product.id)),
    [selected],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="چاپ برچسب‌ها"
        description="انتخاب کالا و پیش‌نمایش لیبل قفسه / بارکد"
        actions={
          <>
            <HeaderButton href="/products" variant="secondary">
              بازگشت
            </HeaderButton>
            <HeaderButton
              onClick={() => {
                setToast("ارسال به چاپگر حرارتی شعبه (دمو)");
                window.setTimeout(() => setToast(null), 2200);
              }}
            >
              چاپ برچسب‌ها
            </HeaderButton>
          </>
        }
      />

      <Panel title="تنظیمات چاپ" bodyClassName="flex flex-wrap gap-2">
        <select
          value={template}
          onChange={(e) => setTemplate(e.target.value as typeof template)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="small">لیبل کوچک بارکد</option>
          <option value="shelf">لیبل قفسه</option>
          <option value="promo">لیبل جشنواره</option>
        </select>
        <p className="self-center text-xs text-slate-500">
          {selected.length} کالا انتخاب شده
        </p>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="انتخاب کالا" bodyClassName="max-h-96 overflow-y-auto space-y-2">
          {products.map((product) => (
            <label
              key={product.id}
              className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2 text-sm hover:bg-slate-50"
            >
              <input
                type="checkbox"
                checked={selected.includes(product.id)}
                onChange={() =>
                  setSelected((prev) =>
                    prev.includes(product.id)
                      ? prev.filter((id) => id !== product.id)
                      : [...prev, product.id],
                  )
                }
              />
              <span className="flex-1 text-slate-800">{product.name}</span>
              <span className="font-mono text-xs text-slate-400">{product.sku}</span>
            </label>
          ))}
        </Panel>

        <Panel title="پیش‌نمایش چاپ" bodyClassName="grid gap-3 sm:grid-cols-2">
          {labels.map((product) => (
            <div
              key={product.id}
              className={
                template === "promo"
                  ? "rounded-xl border-2 border-amber-400 bg-amber-50 p-3"
                  : template === "small"
                    ? "rounded-lg border border-slate-300 bg-white p-2"
                    : "rounded-xl border border-slate-300 bg-white p-3 shadow-sm"
              }
            >
              <p className="text-xs font-semibold text-slate-900">{product.name}</p>
              <p className="mt-1 font-mono text-[10px] tracking-widest text-slate-600">
                ||||| {toPersianDigits(product.barcode.slice(-8))} |||||
              </p>
              <p className="mt-2 text-sm font-bold tabular-nums text-teal-800">
                {formatMoney(product.sellPrice)}
              </p>
              {template === "promo" && (
                <p className="mt-1 text-[10px] font-medium text-amber-800">
                  بازگشت به مدرسه
                </p>
              )}
              <p className="mt-1 text-[10px] text-slate-400">{product.sku}</p>
            </div>
          ))}
          {labels.length === 0 && (
            <p className="col-span-full py-10 text-center text-sm text-slate-500">
              برای پیش‌نمایش، کالا انتخاب کنید.
            </p>
          )}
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
