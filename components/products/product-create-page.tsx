"use client";

import { useState } from "react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import {
  brands,
  categories,
  sellingPriceGroups,
  units,
  variationTemplates,
  warranties,
} from "@/lib/data/catalog";
import { locations } from "@/lib/data/locations";
import { formatNumber } from "@/lib/utils/format";

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";
const labelCls = "mb-1 block text-xs font-medium text-slate-600";

export function ProductCreatePage() {
  const [toast, setToast] = useState<string | null>(null);
  const [stocks, setStocks] = useState(
    Object.fromEntries(locations.map((l) => [l.id, 0])) as Record<string, number>,
  );

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setToast("کالا با موفقیت ثبت شد (نمایش دمو)");
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="افزودن کالا"
        description="فرم چندبخشی تعریف کالای جدید در کاتالوگ آنلاین تحریر"
        actions={
          <HeaderButton href="/products" variant="secondary">
            بازگشت به فهرست
          </HeaderButton>
        }
      />

      <form onSubmit={onSubmit} className="space-y-4">
        <Panel title="۱. اطلاعات پایه">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <Field label="نام کالا" required>
              <input className={field} required placeholder="مثلاً خودکار آبی..." />
            </Field>
            <Field label="SKU" required>
              <input className={field} required placeholder="PEN-..." />
            </Field>
            <Field label="بارکد">
              <input className={field} placeholder="۶۲۶..." />
            </Field>
            <Field label="برند" required>
              <select className={field} required defaultValue="">
                <option value="" disabled>
                  انتخاب برند
                </option>
                {brands.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="دسته" required>
              <select className={field} required defaultValue="">
                <option value="" disabled>
                  انتخاب دسته
                </option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="واحد" required>
              <select className={field} required defaultValue="u-pcs">
                {units.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </Panel>

        <Panel title="۲. قیمت‌گذاری">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <Field label="قیمت خرید (تومان)" required>
              <input className={field} type="number" min={0} required />
            </Field>
            <Field label="قیمت فروش (تومان)" required>
              <input className={field} type="number" min={0} required />
            </Field>
            <Field label="گروه قیمت فروش">
              <select className={field} defaultValue="pg-retail">
                {sellingPriceGroups.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="مالیات (٪)">
              <input className={field} type="number" defaultValue={9} min={0} />
            </Field>
          </div>
        </Panel>

        <Panel title="۳. موجودی">
          <div className="mb-3 max-w-xs">
            <Field label="حداقل موجودی هشدار">
              <input className={field} type="number" defaultValue={20} min={0} />
            </Field>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {locations.map((location) => (
              <Field key={location.id} label={`موجودی اول دوره · ${location.name}`}>
                <input
                  className={field}
                  type="number"
                  min={0}
                  value={stocks[location.id]}
                  onChange={(e) =>
                    setStocks((prev) => ({
                      ...prev,
                      [location.id]: Number(e.target.value) || 0,
                    }))
                  }
                />
              </Field>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            مجموع اول دوره:{" "}
            {formatNumber(
              Object.values(stocks).reduce((sum, value) => sum + value, 0),
            )}
          </p>
        </Panel>

        <Panel title="۴. تنوع">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="قالب تنوع">
              <select className={field} defaultValue="">
                <option value="">بدون تنوع</option>
                {variationTemplates.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.values.join("، ")})
                  </option>
                ))}
              </select>
            </Field>
            <Field label="مقدار تنوع">
              <input className={field} placeholder="مثلاً آبی / ۰.۷" />
            </Field>
          </div>
        </Panel>

        <Panel title="۵. تصویر و توضیحات فروش آنلاین">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="آدرس تصویر (URL)">
              <input className={field} placeholder="https://..." />
            </Field>
            <Field label="نمایش در فروشگاه آنلاین">
              <select className={field} defaultValue="yes">
                <option value="yes">بله</option>
                <option value="no">خیر</option>
              </select>
            </Field>
            <div className="md:col-span-2">
              <Field label="توضیحات">
                <textarea
                  className="min-h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
                  placeholder="توضیح کوتاه برای صفحه محصول سایت..."
                />
              </Field>
            </div>
          </div>
        </Panel>

        <Panel title="۶. گارانتی و یادداشت">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="گارانتی">
              <select className={field} defaultValue="w-none">
                {warranties.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="یادداشت داخلی">
              <input className={field} placeholder="اختیاری" />
            </Field>
          </div>
        </Panel>

        <div className="flex flex-wrap justify-end gap-2">
          <HeaderButton href="/products" variant="secondary">
            انصراف
          </HeaderButton>
          <HeaderButton type="submit">ذخیره کالا</HeaderButton>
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

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className={labelCls}>
        {label}
        {required && <span className="mr-1 text-rose-500">*</span>}
      </span>
      {children}
    </label>
  );
}
