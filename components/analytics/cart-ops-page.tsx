"use client";

import { useState } from "react";
import { Eye, ShoppingCart, Trash2 } from "lucide-react";
import { OnlineOnlyBadge } from "@/components/analytics/online-only-badge";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { Panel } from "@/components/ui/panel";
import {
  cartOwnerTypeLabels,
  carts,
  type CartRow,
} from "@/lib/data/analytics/commerce-online";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

export function CartOpsPage() {
  const [rows, setRows] = useState(carts);
  const [toast, setToast] = useState<string | null>(null);
  const [view, setView] = useState<CartRow | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2000);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · سبد خرید"
        description="مشاهده و حذف ظاهری — فقط فروشگاه آنلاین"
        actions={
          <>
            <OnlineOnlyBadge />
            <HeaderButton href="/analytics/reports/cart" variant="secondary">
              گزارش سبد
            </HeaderButton>
          </>
        }
      />

      <Panel title="سبدهای سایت" description="بدون داده حضوری">
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-3 py-2 text-right font-medium">مالک</th>
                <th className="px-3 py-2 text-right font-medium">نوع</th>
                <th className="px-3 py-2 text-right font-medium">ارزش</th>
                <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2 text-right font-medium">اکشن</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-2.5 font-medium">{row.ownerName}</td>
                  <td className="px-3 py-2.5 text-xs">
                    {cartOwnerTypeLabels[row.ownerType]}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {formatMoney(row.value, false)}
                  </td>
                  <td className="px-3 py-2.5 text-xs">
                    {row.abandoned ? "رهاشده" : "فعال"}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center text-xs text-teal-700 hover:underline"
                        onClick={() => setView(row)}
                      >
                        <Eye className="ml-1 size-3.5" />
                        مشاهده
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center text-xs text-rose-600 hover:underline"
                        onClick={() => {
                          setRows((prev) => prev.filter((r) => r.id !== row.id));
                          showToast(`سبد ${row.id} حذف شد (دمو)`);
                        }}
                      >
                        <Trash2 className="ml-1 size-3.5" />
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={Boolean(view)}
        onClose={() => setView(null)}
        title="جزئیات سبد"
      >
        {view && (
          <div className="space-y-2 text-sm text-slate-700">
            <p>
              <span className="text-slate-500">مالک:</span> {view.ownerName}
            </p>
            <p>
              <span className="text-slate-500">اقلام:</span>{" "}
              {formatNumber(view.itemCount)}
            </p>
            <p>
              <span className="text-slate-500">ارزش:</span>{" "}
              {formatMoney(view.value, false)}
            </p>
            <p>
              <span className="text-slate-500">کوپن:</span>{" "}
              {view.coupon ?? "—"}
            </p>
            <p>
              <span className="text-slate-500">به‌روزرسانی:</span>{" "}
              {formatJalaliShort(view.updatedAt)}
            </p>
            <button
              type="button"
              className="mt-2 inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm text-white"
              onClick={() => {
                setView(null);
                showToast(`سبد ${view.id} به سفارش تبدیل شد (دمو)`);
              }}
            >
              <ShoppingCart className="ml-1.5 size-4" />
              تبدیل به سفارش
            </button>
          </div>
        )}
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
