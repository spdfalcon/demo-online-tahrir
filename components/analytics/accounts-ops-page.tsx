"use client";

import { useMemo, useState } from "react";
import { MapPin, Plus, UserCircle } from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { Panel } from "@/components/ui/panel";
import { siteAccounts } from "@/lib/data/analytics/commerce-online";
import {
  formatJalaliShort,
  formatNumber,
} from "@/lib/utils/format";

type TabId = "users" | "addresses";

const TABS: Array<{ id: TabId; label: string; icon?: typeof UserCircle }> = [
  { id: "users", label: "کاربران", icon: UserCircle },
  { id: "addresses", label: "آدرس‌ها", icon: MapPin },
];

export function AccountsOpsPage() {
  const [tab, setTab] = useState<TabId>("users");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");

  const rows = useMemo(() => {
    const q = query.trim();
    if (!q) return siteAccounts;
    return siteAccounts.filter(
      (a) => a.name.includes(q) || a.mobile.includes(q),
    );
  }, [query]);

  const addresses = useMemo(
    () =>
      siteAccounts
        .filter((a) => a.addressCount > 0)
        .flatMap((a) =>
          Array.from({ length: a.addressCount }, (_, i) => ({
            id: `${a.id}-addr-${i}`,
            user: a.name,
            mobile: a.mobile,
            title: i === 0 ? "منزل" : "محل کار",
            city: a.city,
            line: `${a.city}، خیابان نمونه ${i + 1}`,
          })),
        ),
    [],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · حساب‌ها"
        description="CRUD سبک کاربران سایت و آدرس‌ها"
        actions={
          <HeaderButton href="/analytics/reports/accounts" variant="secondary">
            گزارش حساب‌ها
          </HeaderButton>
        }
      />

      <OpsTabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "users" && (
        <Panel title="کاربران سایت">
          <div className="mb-3 flex flex-wrap gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو…"
              className="h-9 min-w-[200px] flex-1 rounded-lg border border-slate-200 px-3 text-sm"
            />
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white"
            >
              <Plus className="ml-1.5 size-4" />
              کاربر جدید
            </button>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">نام</th>
                  <th className="px-3 py-2 text-right font-medium">موبایل</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                  <th className="px-3 py-2 text-right font-medium">سفارش</th>
                  <th className="px-3 py-2 text-right font-medium">ثبت‌نام</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td className="px-3 py-2.5 font-medium">{a.name}</td>
                    <td className="px-3 py-2.5 tabular-nums" dir="ltr">
                      {a.mobile}
                    </td>
                    <td className="px-3 py-2.5 text-xs">{a.status}</td>
                    <td className="px-3 py-2.5">
                      <ChannelBadge channel={a.preferredChannel} />
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatNumber(a.orderCount)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatJalaliShort(a.registeredAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "addresses" && (
        <Panel title="آدرس‌های ثبت‌شده">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">کاربر</th>
                  <th className="px-3 py-2 text-right font-medium">عنوان</th>
                  <th className="px-3 py-2 text-right font-medium">شهر</th>
                  <th className="px-3 py-2 text-right font-medium">آدرس</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {addresses.map((addr) => (
                  <tr key={addr.id}>
                    <td className="px-3 py-2.5 font-medium">{addr.user}</td>
                    <td className="px-3 py-2.5 text-xs">{addr.title}</td>
                    <td className="px-3 py-2.5 text-slate-600">{addr.city}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {addr.line}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="کاربر جدید"
      >
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">نام</span>
            <input
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">موبایل</span>
            <input
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              dir="ltr"
            />
          </label>
          <button
            type="button"
            className="h-9 w-full rounded-lg bg-teal-700 text-sm font-medium text-white"
            onClick={() => {
              setCreateOpen(false);
              setToast(`کاربر «${name || "بدون نام"}» ساخته شد (دمو)`);
              window.setTimeout(() => setToast(null), 2000);
              setName("");
              setMobile("");
            }}
          >
            ذخیره
          </button>
        </div>
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
