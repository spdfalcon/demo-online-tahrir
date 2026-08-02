"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import {
  crmLeadSourceLabels,
  crmLeadStatusLabels,
  crmLeads,
} from "@/lib/data/crm";
import { getLocationName } from "@/lib/data/locations";
import type { CrmLeadSource, CrmLeadStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant: Record<
  CrmLeadStatus,
  "info" | "warning" | "success" | "danger" | "muted"
> = {
  new: "info",
  contacted: "warning",
  qualified: "success",
  won: "success",
  lost: "muted",
};

export function CrmLeadsPage() {
  const { locationId, channel } = useWorkspace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<CrmLeadStatus | "all">("all");
  const [source, setSource] = useState<CrmLeadSource | "all">("all");
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return crmLeads
      .filter((lead) => {
        if (locationId !== "all" && lead.locationId !== locationId) return false;
        if (channel !== "all" && lead.channel !== channel) return false;
        if (status !== "all" && lead.status !== status) return false;
        if (source !== "all" && lead.source !== source) return false;
        if (!q) return true;
        return (
          lead.name.toLowerCase().includes(q) ||
          lead.organization?.toLowerCase().includes(q) ||
          lead.owner.toLowerCase().includes(q) ||
          lead.mobile.includes(q)
        );
      })
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }, [locationId, channel, status, source, query]);

  const pipeline = filtered
    .filter((lead) => lead.status !== "lost" && lead.status !== "won")
    .reduce((sum, lead) => sum + lead.value, 0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="سرنخ‌ها"
        description="سرنخ مدارس، عمده و مشتریان آنلاین/حضوری"
        actions={
          <HeaderButton
            onClick={() => {
              setToast("سرنخ جدید ثبت شد (دمو)");
              window.setTimeout(() => setToast(null), 2200);
            }}
          >
            <Plus className="ml-1.5 size-4" />
            افزودن سرنخ
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="سرنخ‌ها"
          value={formatNumber(filtered.length)}
          icon={Target}
          accent="teal"
        />
        <StatCard
          title="ارزش قیف"
          value={formatMoney(pipeline)}
          icon={Target}
          accent="blue"
        />
        <StatCard
          title="برنده‌شده"
          value={formatNumber(
            filtered.filter((lead) => lead.status === "won").length,
          )}
          icon={Target}
          accent="amber"
        />
      </div>

      <Panel title="فهرست سرنخ‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو نام، سازمان، مسئول..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as CrmLeadStatus | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(Object.keys(crmLeadStatusLabels) as CrmLeadStatus[]).map(
              (key) => (
                <option key={key} value={key}>
                  {crmLeadStatusLabels[key]}
                </option>
              ),
            )}
          </select>
          <select
            value={source}
            onChange={(e) => setSource(e.target.value as CrmLeadSource | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه منابع</option>
            {(Object.keys(crmLeadSourceLabels) as CrmLeadSource[]).map(
              (key) => (
                <option key={key} value={key}>
                  {crmLeadSourceLabels[key]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">نام</th>
                <th className="px-3 py-2.5 text-right font-medium">منبع</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">مسئول</th>
                <th className="px-3 py-2.5 text-right font-medium">ارزش</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">تاریخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">{lead.name}</div>
                    <div className="text-xs text-slate-500">
                      {lead.organization ?? lead.mobile}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {crmLeadSourceLabels[lead.source]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {channelLabels[lead.channel]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(lead.locationId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{lead.owner}</td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(lead.value, false)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={statusVariant[lead.status]}>
                      {crmLeadStatusLabels[lead.status]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">
                    {formatJalaliShort(lead.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
