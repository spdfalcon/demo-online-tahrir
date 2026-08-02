"use client";

import { useState } from "react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import {
  expenseCategories,
  expensePaymentMethodLabels,
  expenseStatusLabels,
} from "@/lib/data/expenses";
import { locations } from "@/lib/data/locations";
import type {
  ExpensePaymentMethod,
  ExpenseStatus,
  LocationId,
} from "@/lib/types";
import { formatMoney } from "@/lib/utils/format";

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function ExpenseCreatePage() {
  const [title, setTitle] = useState("اجاره مرداد شعبه");
  const [categoryId, setCategoryId] = useState(
    expenseCategories[0]?.id ?? "ec-rent",
  );
  const [locationId, setLocationId] = useState<LocationId>("LOC-VN");
  const [amount, setAmount] = useState(5_000_000);
  const [paymentMethod, setPaymentMethod] =
    useState<ExpensePaymentMethod>("transfer");
  const [paymentStatus, setPaymentStatus] = useState<ExpenseStatus>("paid");
  const [paidTo, setPaidTo] = useState("");
  const [createdBy, setCreatedBy] = useState("سارا نوری");
  const [note, setNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim() || amount <= 0) return;
    setToast("هزینه با موفقیت ثبت شد (نمایش دمو)");
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="افزودن هزینه"
        description="ثبت هزینه عملیاتی برای یک شعبه یا فروشگاه آنلاین"
        actions={
          <HeaderButton href="/expenses" variant="secondary">
            بازگشت به فهرست
          </HeaderButton>
        }
      />

      <form onSubmit={onSubmit} className="space-y-4">
        <Panel title="اطلاعات هزینه">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <label className="block text-sm md:col-span-2 xl:col-span-3">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                عنوان
              </span>
              <input
                className={field}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="مثلاً اجاره مرداد شعبه ونک"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                دسته هزینه
              </span>
              <select
                className={field}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {expenseCategories
                  .filter((item) => item.status === "active")
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>
            </label>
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
                تاریخ
              </span>
              <input className={field} type="date" defaultValue="2026-08-02" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                مبلغ (تومان)
              </span>
              <input
                type="number"
                min={1}
                className={field}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                required
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                روش پرداخت
              </span>
              <select
                className={field}
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as ExpensePaymentMethod)
                }
              >
                {(
                  Object.keys(
                    expensePaymentMethodLabels,
                  ) as ExpensePaymentMethod[]
                ).map((key) => (
                  <option key={key} value={key}>
                    {expensePaymentMethodLabels[key]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                وضعیت پرداخت
              </span>
              <select
                className={field}
                value={paymentStatus}
                onChange={(e) =>
                  setPaymentStatus(e.target.value as ExpenseStatus)
                }
              >
                {(Object.keys(expenseStatusLabels) as ExpenseStatus[])
                  .filter((key) => key !== "cancelled")
                  .map((key) => (
                    <option key={key} value={key}>
                      {expenseStatusLabels[key]}
                    </option>
                  ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                دریافت‌کننده
              </span>
              <input
                className={field}
                value={paidTo}
                onChange={(e) => setPaidTo(e.target.value)}
                placeholder="نام شخص یا سازمان"
              />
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
              <textarea
                className="min-h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="توضیح اختیاری"
              />
            </label>
          </div>
        </Panel>

        <Panel title="جمع‌بندی">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">مبلغ هزینه</span>
            <span className="text-base font-semibold tabular-nums text-slate-900">
              {formatMoney(amount)}
            </span>
          </div>
        </Panel>

        <div className="flex flex-wrap justify-end gap-2">
          <HeaderButton href="/expenses" variant="secondary">
            انصراف
          </HeaderButton>
          <HeaderButton type="submit">ثبت هزینه</HeaderButton>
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
