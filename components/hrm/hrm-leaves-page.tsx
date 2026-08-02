"use client";

import { useMemo, useState } from "react";
import { CalendarOff, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  leaveRequests,
  leaveStatusLabels,
  leaveTypeLabels,
} from "@/lib/data/hrm";
import { getLocationName } from "@/lib/data/locations";
import type { LeaveStatus, LeaveType } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import { formatJalaliShort, formatNumber } from "@/lib/utils/format";

const statusVariant: Record<LeaveStatus, "warning" | "success" | "danger"> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

export function HrmLeavesPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<LeaveStatus | "all">("all");
  const [type, setType] = useState<LeaveType | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leaveRequests.filter((leave) => {
      if (locationId !== "all" && leave.locationId !== locationId) return false;
      if (status !== "all" && leave.status !== status) return false;
      if (type !== "all" && leave.type !== type) return false;
      if (!q) return true;
      return (
        leave.employeeName.toLowerCase().includes(q) ||
        leave.reason.toLowerCase().includes(q)
      );
    });
  }, [locationId, status, type, query]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="مرخصی‌ها"
        description="درخواست‌های مرخصی کارکنان — لیست استاتیک دمو"
        actions={
          <HeaderButton href="/hrm/attendance" variant="secondary">
            حضور و غیاب
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="کل درخواست‌ها"
          value={formatNumber(filtered.length)}
          icon={CalendarOff}
          accent="teal"
        />
        <StatCard
          title="در انتظار"
          value={formatNumber(
            filtered.filter((item) => item.status === "pending").length,
          )}
          icon={CalendarOff}
          accent="amber"
        />
        <StatCard
          title="روزهای تأیید‌شده"
          value={formatNumber(
            filtered
              .filter((item) => item.status === "approved")
              .reduce((sum, item) => sum + item.days, 0),
          )}
          icon={CalendarOff}
          accent="blue"
        />
      </div>

      <Panel title="فهرست مرخصی‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو کارمند یا دلیل..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as LeaveStatus | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(Object.keys(leaveStatusLabels) as LeaveStatus[]).map((key) => (
              <option key={key} value={key}>
                {leaveStatusLabels[key]}
              </option>
            ))}
          </select>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as LeaveType | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه انواع</option>
            {(Object.keys(leaveTypeLabels) as LeaveType[]).map((key) => (
              <option key={key} value={key}>
                {leaveTypeLabels[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کارمند</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">نوع</th>
                <th className="px-3 py-2.5 text-right font-medium">از</th>
                <th className="px-3 py-2.5 text-right font-medium">تا</th>
                <th className="px-3 py-2.5 text-right font-medium">روز</th>
                <th className="px-3 py-2.5 text-right font-medium">دلیل</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((leave) => (
                <tr key={leave.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {leave.employeeName}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(leave.locationId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {leaveTypeLabels[leave.type]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {formatJalaliShort(leave.startsAt)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {formatJalaliShort(leave.endsAt)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(leave.days)}
                  </td>
                  <td className="max-w-xs px-3 py-2.5 text-slate-600">
                    {leave.reason}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={statusVariant[leave.status]}>
                      {leaveStatusLabels[leave.status]}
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
