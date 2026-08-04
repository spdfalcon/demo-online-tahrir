"use client";

import { useMemo, useState } from "react";
import { ScrollText } from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import {
  logSourceLabels,
  systemLogs,
  type SystemLogRow,
} from "@/lib/data/analytics/site-support";
import { formatJalaliShort } from "@/lib/utils/format";

type TabId = "all" | "branch" | "api";

const TABS: Array<{ id: TabId; label: string; icon?: typeof ScrollText }> = [
  { id: "all", label: "همه", icon: ScrollText },
  { id: "branch", label: "شعبه", icon: ScrollText },
  { id: "api", label: "API / ادمین", icon: ScrollText },
];

export function LogsOpsPage() {
  const [tab, setTab] = useState<TabId>("all");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const rows = useMemo(() => {
    let list: SystemLogRow[] = [...systemLogs].sort(
      (a, b) => +new Date(b.at) - +new Date(a.at),
    );
    if (tab === "branch") list = list.filter((r) => r.source === "branch");
    if (tab === "api")
      list = list.filter((r) => r.source === "api" || r.source === "admin");
    const q = query.trim();
    if (q) {
      list = list.filter(
        (r) =>
          r.action.includes(q) ||
          r.actor.includes(q) ||
          r.detail.includes(q),
      );
    }
    return list;
  }, [tab, query]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · لاگ"
        description="مرور و فیلتر رویدادهای سیستم (فقط خواندنی در دمو)"
        actions={
          <HeaderButton href="/analytics/reports/logs" variant="secondary">
            گزارش لاگ
          </HeaderButton>
        }
      />

      {toast && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-800">
          {toast}
        </div>
      )}

      <OpsTabs tabs={TABS} value={tab} onChange={setTab} />

      <Panel title="رویدادها">
        <div className="mb-3 flex flex-wrap gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو…"
            className="h-9 min-w-[200px] flex-1 rounded-lg border border-slate-200 px-3 text-sm"
          />
          <button
            type="button"
            className="h-9 rounded-lg border border-slate-200 px-3 text-sm"
            onClick={() => {
              setToast("خروجی CSV شبیه‌سازی شد (دمو)");
              window.setTimeout(() => setToast(null), 2200);
            }}
          >
            خروجی CSV
          </button>
        </div>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-3 py-2 text-right font-medium">زمان</th>
                <th className="px-3 py-2 text-right font-medium">منبع</th>
                <th className="px-3 py-2 text-right font-medium">بازیگر</th>
                <th className="px-3 py-2 text-right font-medium">عمل</th>
                <th className="px-3 py-2 text-right font-medium">جزئیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.slice(0, 50).map((r) => (
                <tr key={r.id}>
                  <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                    {formatJalaliShort(r.at)}
                  </td>
                  <td className="px-3 py-2.5 text-xs">
                    {logSourceLabels[r.source]}
                  </td>
                  <td className="px-3 py-2.5">{r.actor}</td>
                  <td className="px-3 py-2.5 font-medium">{r.action}</td>
                  <td className="max-w-sm truncate px-3 py-2.5 text-slate-600">
                    {r.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
