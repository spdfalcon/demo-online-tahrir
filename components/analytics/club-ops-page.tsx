"use client";

import { useMemo, useState } from "react";
import {
  Award,
  Coins,
  Plus,
  Settings2,
} from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { Panel } from "@/components/ui/panel";
import {
  clubLevelColor,
  clubLevelLabel,
  clubMembers,
  clubRewards,
  clubRules,
  pointSourceLabels,
} from "@/lib/data/analytics/club-members";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatNumber,
} from "@/lib/utils/format";
import { matchChannel, matchLocation } from "@/lib/reports/filters";

type TabId = "members" | "rules" | "rewards" | "adjust";

const TABS: Array<{ id: TabId; label: string; icon?: typeof Award }> = [
  { id: "members", label: "اعضا", icon: Award },
  { id: "rules", label: "قوانین امتیاز", icon: Settings2 },
  { id: "rewards", label: "پاداش‌ها", icon: Coins },
  { id: "adjust", label: "تعدیل دستی", icon: Plus },
];

export function ClubOpsPage() {
  const workspace = useWorkspace();
  const [tab, setTab] = useState<TabId>("members");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustName, setAdjustName] = useState(clubMembers[0]?.name ?? "");
  const [adjustPoints, setAdjustPoints] = useState("100");
  const [adjustNote, setAdjustNote] = useState("تعدیل دستی دمو");

  const members = useMemo(() => {
    const q = query.trim();
    return clubMembers.filter((m) => {
      if (
        workspace.locationId !== "all" &&
        !matchLocation(m.homeLocationId, workspace.locationId) &&
        m.preferredChannel !== "online"
      ) {
        // keep online-preferring members visible; filter home branch otherwise
        return false;
      }
      if (
        workspace.channel !== "all" &&
        !matchChannel(m.preferredChannel, workspace.channel)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.includes(q) ||
        m.mobile.includes(q) ||
        m.code.includes(q)
      );
    });
  }, [query, workspace.channel, workspace.locationId]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · باشگاه مشتریان"
        description="اعضا، قوانین، پاداش و تعدیل امتیاز — دموی تعاملی"
        actions={
          <HeaderButton href="/analytics/reports/club" variant="secondary">
            گزارش باشگاه
          </HeaderButton>
        }
      />

      <OpsTabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "members" && (
        <Panel
          title="اعضای باشگاه"
          description="فیلتر هدر (شعبه/کانال) روی لیست اثر می‌گذارد"
        >
          <div className="mb-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی عضو…"
              className="h-9 w-full max-w-sm rounded-lg border border-slate-200 px-3 text-sm"
            />
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">کد</th>
                  <th className="px-3 py-2 text-right font-medium">مشتری</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                  <th className="px-3 py-2 text-right font-medium">سطح</th>
                  <th className="px-3 py-2 text-right font-medium">امتیاز</th>
                  <th className="px-3 py-2 text-right font-medium">عضویت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2.5 font-mono text-xs">{m.code}</td>
                    <td className="px-3 py-2.5">
                      <p className="font-medium">{m.name}</p>
                      <p className="text-[11px] text-slate-500" dir="ltr">
                        {m.mobile}
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <ChannelBadge channel={m.preferredChannel} />
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className="inline-flex rounded-md px-2 py-0.5 text-[11px] text-white"
                        style={{ background: clubLevelColor(m.level) }}
                      >
                        {clubLevelLabel(m.level)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatNumber(m.pointsAvailable)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatJalaliShort(m.joinedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "rules" && (
        <Panel title="قوانین امتیاز" description="نرخ کسب امتیاز به‌ازای کانال">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">عنوان</th>
                  <th className="px-3 py-2 text-right font-medium">منبع</th>
                  <th className="px-3 py-2 text-right font-medium">نرخ</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">اکشن</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clubRules.map((rule) => (
                  <tr key={rule.id}>
                    <td className="px-3 py-2.5 font-medium">{rule.title}</td>
                    <td className="px-3 py-2.5 text-xs">
                      {pointSourceLabels[rule.source]}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {rule.rateLabel}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {rule.channel === "all" ? "همه" : (
                        <ChannelBadge channel={rule.channel} />
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {rule.active ? (
                        <span className="text-teal-700">فعال</span>
                      ) : (
                        <span className="text-slate-400">غیرفعال</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        className="text-xs text-teal-700 hover:underline"
                        onClick={() =>
                          showToast(
                            rule.active
                              ? `قانون «${rule.title}» غیرفعال شد (دمو)`
                              : `قانون «${rule.title}» فعال شد (دمو)`,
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

      {tab === "rewards" && (
        <Panel title="پاداش‌ها" description="کاتالوگ بازخرید امتیاز">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">عنوان</th>
                  <th className="px-3 py-2 text-right font-medium">هزینه امتیاز</th>
                  <th className="px-3 py-2 text-right font-medium">موجودی</th>
                  <th className="px-3 py-2 text-right font-medium">مصرف‌شده</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clubRewards.map((rw) => (
                  <tr key={rw.id}>
                    <td className="px-3 py-2.5 font-medium">{rw.title}</td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatNumber(rw.costPoints)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatNumber(rw.stock)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-600">
                      {formatNumber(rw.redeemed)}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {rw.active ? (
                        <span className="text-teal-700">فعال</span>
                      ) : (
                        <span className="text-slate-400">متوقف</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "adjust" && (
        <Panel
          title="تعدیل دستی امتیاز"
          description="ثبت ظاهری بدون persist — برای دموی پشتیبانی"
        >
          <button
            type="button"
            onClick={() => setAdjustOpen(true)}
            className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"
          >
            <Plus className="ml-1.5 size-4" />
            ثبت تعدیل
          </button>
        </Panel>
      )}

      <Modal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        title="تعدیل امتیاز"
      >
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">عضو</span>
            <select
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={adjustName}
              onChange={(e) => setAdjustName(e.target.value)}
            >
              {clubMembers.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">امتیاز (+/-)</span>
            <input
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={adjustPoints}
              onChange={(e) => setAdjustPoints(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">یادداشت</span>
            <input
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={adjustNote}
              onChange={(e) => setAdjustNote(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="h-9 w-full rounded-lg bg-teal-700 text-sm font-medium text-white"
            onClick={() => {
              setAdjustOpen(false);
              showToast(
                `تعدیل ${adjustPoints} امتیاز برای «${adjustName}» ثبت شد (دمو)`,
              );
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
