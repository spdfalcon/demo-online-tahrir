"use client";

import { useState } from "react";
import { Heart, Trash2 } from "lucide-react";
import { OnlineOnlyBadge } from "@/components/analytics/online-only-badge";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import {
  wishlistItems,
  wishlistLists,
} from "@/lib/data/analytics/commerce-online";
import {
  formatJalaliShort,
  formatNumber,
} from "@/lib/utils/format";

type TabId = "items" | "lists";

const TABS: Array<{ id: TabId; label: string; icon?: typeof Heart }> = [
  { id: "items", label: "آیتم‌ها", icon: Heart },
  { id: "lists", label: "لیست‌ها", icon: Heart },
];

export function WishlistOpsPage() {
  const [tab, setTab] = useState<TabId>("items");
  const [items, setItems] = useState(wishlistItems);
  const [toast, setToast] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · علاقه‌مندی‌ها"
        description="مدیریت آیتم‌ها — فقط فروشگاه آنلاین"
        actions={
          <>
            <OnlineOnlyBadge />
            <HeaderButton href="/analytics/reports/wishlist" variant="secondary">
              گزارش علاقه‌مندی
            </HeaderButton>
          </>
        }
      />

      <OpsTabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "items" && (
        <Panel title="آیتم‌های علاقه‌مندی">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">محصول</th>
                  <th className="px-3 py-2 text-right font-medium">کاربر</th>
                  <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  <th className="px-3 py-2 text-right font-medium">اکشن</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2.5 font-medium">
                      {item.productName}
                    </td>
                    <td className="px-3 py-2.5">{item.userName}</td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatJalaliShort(item.addedAt)}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        className="inline-flex items-center text-xs text-rose-600 hover:underline"
                        onClick={() => {
                          setItems((prev) =>
                            prev.filter((i) => i.id !== item.id),
                          );
                          setToast("آیتم حذف شد (دمو)");
                          window.setTimeout(() => setToast(null), 2000);
                        }}
                      >
                        <Trash2 className="ml-1 size-3.5" />
                        حذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "lists" && (
        <Panel title="لیست‌های کاربران">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">کاربر</th>
                  <th className="px-3 py-2 text-right font-medium">آیتم</th>
                  <th className="px-3 py-2 text-right font-medium">به‌روزرسانی</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {wishlistLists.map((list) => (
                  <tr key={list.id}>
                    <td className="px-3 py-2.5 font-medium">{list.userName}</td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatNumber(list.itemCount)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatJalaliShort(list.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {toast && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
