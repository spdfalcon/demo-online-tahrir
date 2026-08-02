"use client";

import { useMemo, useState } from "react";
import { Percent, Search, Users, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import { getLocationName } from "@/lib/data/locations";
import { salesCommissionAgents } from "@/lib/data/users";
import { formatMoney, formatNumber } from "@/lib/utils/format";

export function SalesAgentsPage() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return salesCommissionAgents;
    return salesCommissionAgents.filter(
      (agent) =>
        agent.name.toLowerCase().includes(q) ||
        agent.mobile.includes(q),
    );
  }, [query]);

  const active = salesCommissionAgents.filter((a) => a.status === "active");
  const monthSales = active.reduce((s, a) => s + a.monthSales, 0);
  const commission = active.reduce(
    (s, a) => s + Math.round((a.monthSales * a.commissionPercent) / 100),
    0,
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="نمایندگان فروش"
        description="کمیسیون و عملکرد نمایندگان فروش عمده و آنلاین"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="نمایندگان فعال"
          value={formatNumber(active.length)}
          icon={Users}
          accent="teal"
        />
        <StatCard
          title="فروش ماه"
          value={formatMoney(monthSales)}
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          title="کمیسیون ماه"
          value={formatMoney(commission)}
          icon={Percent}
          accent="amber"
        />
        <StatCard
          title="مشتریان تخصیص‌یافته"
          value={formatNumber(
            active.reduce((s, a) => s + a.assignedCustomers, 0),
          )}
          icon={Users}
          accent="slate"
        />
      </div>

      <Panel title="فهرست نمایندگان" bodyClassName="space-y-4">
        <label className="relative block max-w-md">
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو نام یا موبایل..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
          />
        </label>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">نام</th>
                <th className="px-3 py-2.5 text-right font-medium">موبایل</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">نرخ٪</th>
                <th className="px-3 py-2.5 text-right font-medium">فروش ماه</th>
                <th className="px-3 py-2.5 text-right font-medium">کمیسیون</th>
                <th className="px-3 py-2.5 text-right font-medium">مشتریان</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((agent) => (
                <tr key={agent.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {agent.name}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-600">
                    {agent.mobile}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {channelLabels[agent.channel]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(agent.locationId)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(agent.commissionPercent)}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(agent.monthSales, false)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatMoney(
                      Math.round(
                        (agent.monthSales * agent.commissionPercent) / 100,
                      ),
                      false,
                    )}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(agent.assignedCustomers)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={agent.status === "active" ? "success" : "muted"}
                    >
                      {agent.status === "active" ? "فعال" : "غیرفعال"}
                    </Badge>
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
