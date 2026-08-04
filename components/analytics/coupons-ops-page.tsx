"use client";

import { useMemo, useState } from "react";
import { Plus, Store, TicketPercent } from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { Panel } from "@/components/ui/panel";
import { siteCoupons } from "@/lib/data/analytics/payments-coupons";
import { discounts } from "@/lib/data/sale-extras";
import { getLocationName } from "@/lib/data/locations";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

type TabId = "site" | "branch";

const TABS: Array<{ id: TabId; label: string; icon?: typeof TicketPercent }> = [
  { id: "site", label: "کوپن سایت", icon: TicketPercent },
  { id: "branch", label: "تخفیف شعبه‌ای", icon: Store },
];

export function CouponsOpsPage() {
  const workspace = useWorkspace();
  const [tab, setTab] = useState<TabId>("site");
  const [toast, setToast] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [code, setCode] = useState("NEWCODE");
  const [value, setValue] = useState("10");

  const branchRows = useMemo(() => {
    return discounts.filter((d) => {
      if (
        d.channel !== "all" &&
        workspace.channel !== "all" &&
        d.channel !== workspace.channel
      ) {
        return false;
      }
      if (
        d.locationId !== "all" &&
        workspace.locationId !== "all" &&
        d.locationId !== workspace.locationId
      ) {
        return false;
      }
      return true;
    });
  }, [workspace.channel, workspace.locationId]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · کوپن‌ها"
        description="CRUD ظاهری کوپن سایت و مشاهده تخفیف شعبه‌ای"
        actions={
          <>
            <HeaderButton href="/analytics/reports/coupons" variant="secondary">
              گزارش کوپن
            </HeaderButton>
            <HeaderButton href="/discount" variant="secondary">
              تخفیفات ERP
            </HeaderButton>
          </>
        }
      />

      <OpsTabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "site" && (
        <Panel title="کوپن‌های سایت" description="کدهای فروشگاه آنلاین">
          <div className="mb-3">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"
            >
              <Plus className="ml-1.5 size-4" />
              کوپن جدید
            </button>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">کد</th>
                  <th className="px-3 py-2 text-right font-medium">مقدار</th>
                  <th className="px-3 py-2 text-right font-medium">استفاده</th>
                  <th className="px-3 py-2 text-right font-medium">فعال</th>
                  <th className="px-3 py-2 text-right font-medium">اکشن</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {siteCoupons.map((c) => (
                  <tr key={c.id}>
                    <td className="px-3 py-2.5 font-mono text-xs">{c.code}</td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {c.type === "percent"
                        ? `${formatNumber(c.value)}٪`
                        : formatMoney(c.value, false)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatNumber(c.usedCount)} / {formatNumber(c.maxUses)}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {c.active ? "بله" : "خیر"}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        className="text-xs text-teal-700 hover:underline"
                        onClick={() =>
                          showToast(
                            `وضعیت کوپن ${c.code} تغییر کرد (دمو)`,
                          )
                        }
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

      {tab === "branch" && (
        <Panel
          title="تخفیف شعبه‌ای"
          description="از ماژول /discount — فیلتر هدر اعمال می‌شود"
        >
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">کد</th>
                  <th className="px-3 py-2 text-right font-medium">نام</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                  <th className="px-3 py-2 text-right font-medium">شعبه</th>
                  <th className="px-3 py-2 text-right font-medium">اعتبار تا</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {branchRows.map((d) => (
                  <tr key={d.id}>
                    <td className="px-3 py-2.5 font-mono text-xs">{d.code}</td>
                    <td className="px-3 py-2.5 font-medium">{d.name}</td>
                    <td className="px-3 py-2.5">
                      {d.channel === "all" ? (
                        "همه"
                      ) : (
                        <ChannelBadge channel={d.channel} />
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {d.locationId === "all"
                        ? "همه"
                        : getLocationName(d.locationId)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatJalaliShort(d.endsAt)}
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
        title="کوپن جدید"
      >
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">کد</span>
            <input
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">درصد تخفیف</span>
            <input
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="h-9 w-full rounded-lg bg-teal-700 text-sm font-medium text-white"
            onClick={() => {
              setCreateOpen(false);
              showToast(`کوپن ${code} با ${value}٪ ساخته شد (دمو)`);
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
