"use client";

import { useMemo, useState } from "react";
import { Bell, Mail } from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import {
  newsletterSubscribers,
  stockAlerts,
} from "@/lib/data/analytics/site-support";
import { getLocationName } from "@/lib/data/locations";
import {
  formatJalaliShort,
  formatNumber,
} from "@/lib/utils/format";

type TabId = "stock" | "newsletter";

const TABS: Array<{ id: TabId; label: string; icon?: typeof Bell }> = [
  { id: "stock", label: "هشدار موجودی", icon: Bell },
  { id: "newsletter", label: "خبرنامه", icon: Mail },
];

export function AlertsOpsPage() {
  const [tab, setTab] = useState<TabId>("stock");
  const [toast, setToast] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [subs, setSubs] = useState(() => [...newsletterSubscribers]);

  const alerts = useMemo(
    () => stockAlerts.filter((a) => !dismissed.has(a.id)),
    [dismissed],
  );

  function flash(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · اطلاع‌رسانی"
        description="بستن هشدار موجودی و مدیریت خبرنامه"
        actions={
          <HeaderButton href="/analytics/reports/alerts" variant="secondary">
            گزارش اطلاع‌رسانی
          </HeaderButton>
        }
      />

      {toast && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-800">
          {toast}
        </div>
      )}

      <OpsTabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "stock" && (
        <Panel title="هشدارهای باز">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">کالا</th>
                  <th className="px-3 py-2 text-right font-medium">شعبه</th>
                  <th className="px-3 py-2 text-right font-medium">موجودی</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {alerts.map((a) => (
                  <tr key={a.id}>
                    <td className="px-3 py-2.5 font-medium">{a.productName}</td>
                    <td className="px-3 py-2.5 text-xs">
                      {getLocationName(a.locationId)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatNumber(a.qty)}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        className="text-xs text-teal-700 underline"
                        onClick={() => {
                          setDismissed((prev) => new Set(prev).add(a.id));
                          flash("هشدار بسته شد (دمو)");
                        }}
                      >
                        بستن
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "newsletter" && (
        <Panel title="مشترکین">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">ایمیل</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subs.map((n) => (
                  <tr key={n.id}>
                    <td className="px-3 py-2.5" dir="ltr">
                      {n.email}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {n.status === "active" ? "فعال" : "لغو"}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatJalaliShort(n.subscribedAt)}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        className="text-xs text-teal-700 underline"
                        onClick={() => {
                          setSubs((prev) =>
                            prev.map((x) =>
                              x.id === n.id
                                ? {
                                    ...x,
                                    status:
                                      x.status === "active"
                                        ? "unsubscribed"
                                        : "active",
                                  }
                                : x,
                            ),
                          );
                          flash("وضعیت خبرنامه تغییر کرد");
                        }}
                      >
                        تغییر وضعیت
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}
