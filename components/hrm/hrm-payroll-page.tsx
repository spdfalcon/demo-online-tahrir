"use client";

import { useMemo, useState } from "react";
import { Search, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { payrollRows } from "@/lib/data/hrm";
import { getLocationName } from "@/lib/data/locations";
import { useWorkspace } from "@/lib/workspace/context";
import { formatMoney, formatNumber } from "@/lib/utils/format";

export function HrmPayrollPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "draft" | "paid">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payrollRows.filter((row) => {
      if (locationId !== "all" && row.locationId !== locationId) return false;
      if (status !== "all" && row.status !== status) return false;
      if (!q) return true;
      return row.employeeName.toLowerCase().includes(q);
    });
  }, [locationId, status, query]);

  const totals = useMemo(() => {
    const base = filtered.reduce((s, r) => s + r.baseSalary, 0);
    const bonus = filtered.reduce((s, r) => s + r.bonus, 0);
    const deductions = filtered.reduce((s, r) => s + r.deductions, 0);
    const net = filtered.reduce((s, r) => s + r.netPay, 0);
    return { base, bonus, deductions, net };
  }, [filtered]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="حقوق و دستمزد"
        description="خلاصه حقوق ماه جاری کارکنان به‌تفکیک شعبه"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="حقوق پایه"
          value={formatMoney(totals.base)}
          icon={Wallet}
          accent="teal"
        />
        <StatCard
          title="پاداش"
          value={formatMoney(totals.bonus)}
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          title="کسورات"
          value={formatMoney(totals.deductions)}
          icon={Wallet}
          accent="amber"
        />
        <StatCard
          title="خالص پرداختی"
          value={formatMoney(totals.net)}
          hint={`${formatNumber(filtered.length)} نفر`}
          icon={Wallet}
          accent="slate"
        />
      </div>

      <Panel title="فیش‌های حقوق · مرداد ۱۴۰۵" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو نام کارمند..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as "all" | "draft" | "paid")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="paid">پرداخت‌شده</option>
            <option value="draft">پیش‌نویس</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کارمند</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">دوره</th>
                <th className="px-3 py-2.5 text-right font-medium">پایه</th>
                <th className="px-3 py-2.5 text-right font-medium">پاداش</th>
                <th className="px-3 py-2.5 text-right font-medium">کسورات</th>
                <th className="px-3 py-2.5 text-right font-medium">خالص</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {row.employeeName}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(row.locationId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{row.period}</td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatMoney(row.baseSalary, false)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatMoney(row.bonus, false)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatMoney(row.deductions, false)}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(row.netPay, false)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={row.status === "paid" ? "success" : "warning"}
                    >
                      {row.status === "paid" ? "پرداخت‌شده" : "پیش‌نویس"}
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
