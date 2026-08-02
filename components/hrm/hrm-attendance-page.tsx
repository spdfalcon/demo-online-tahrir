"use client";

import { useMemo, useState } from "react";
import { Clock3, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  attendanceRecords,
  attendanceStatusLabels,
} from "@/lib/data/hrm";
import { getLocationName } from "@/lib/data/locations";
import type { AttendanceStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import { formatJalaliShort, formatNumber } from "@/lib/utils/format";

const statusVariant: Record<
  AttendanceStatus,
  "success" | "danger" | "warning" | "info"
> = {
  present: "success",
  absent: "danger",
  late: "warning",
  leave: "info",
};

export function HrmAttendancePage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<AttendanceStatus | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return attendanceRecords
      .filter((row) => {
        if (locationId !== "all" && row.locationId !== locationId) return false;
        if (status !== "all" && row.status !== status) return false;
        if (!q) return true;
        return row.employeeName.toLowerCase().includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [locationId, status, query]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="حضور و غیاب"
        description="لیست استاتیک حضور روزانه کارکنان شعب"
        actions={
          <HeaderButton href="/hrm/leaves" variant="secondary">
            مرخصی‌ها
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(Object.keys(attendanceStatusLabels) as AttendanceStatus[]).map(
          (key) => (
            <StatCard
              key={key}
              title={attendanceStatusLabels[key]}
              value={formatNumber(
                filtered.filter((row) => row.status === key).length,
              )}
              icon={Clock3}
              accent={
                key === "present"
                  ? "teal"
                  : key === "late"
                    ? "amber"
                    : key === "leave"
                      ? "blue"
                      : "rose"
              }
            />
          ),
        )}
      </div>

      <Panel title="فهرست حضور و غیاب" bodyClassName="space-y-4">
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
              setStatus(e.target.value as AttendanceStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(Object.keys(attendanceStatusLabels) as AttendanceStatus[]).map(
              (key) => (
                <option key={key} value={key}>
                  {attendanceStatusLabels[key]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">تاریخ</th>
                <th className="px-3 py-2.5 text-right font-medium">کارمند</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">ورود</th>
                <th className="px-3 py-2.5 text-right font-medium">خروج</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 text-slate-600">
                    {formatJalaliShort(row.date)}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {row.employeeName}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(row.locationId)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-600">
                    {row.checkIn ?? "—"}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-600">
                    {row.checkOut ?? "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={statusVariant[row.status]}>
                      {attendanceStatusLabels[row.status]}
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
