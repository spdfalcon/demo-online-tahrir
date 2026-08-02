"use client";

import { useMemo, useState } from "react";
import { Search, UsersRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  employeeDepartmentLabels,
  employeeStatusLabels,
  employees,
} from "@/lib/data/hrm";
import { getLocationName, locations } from "@/lib/data/locations";
import type { EmployeeDepartment, EmployeeStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant: Record<EmployeeStatus, "success" | "muted" | "info"> = {
  active: "success",
  inactive: "muted",
  on_leave: "info",
};

export function HrmEmployeesPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState<EmployeeDepartment | "all">(
    "all",
  );
  const [status, setStatus] = useState<EmployeeStatus | "all">("all");
  const [branchId, setBranchId] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const loc = locationId !== "all" ? locationId : branchId;
    return employees.filter((employee) => {
      if (loc !== "all" && employee.locationId !== loc) return false;
      if (department !== "all" && employee.department !== department) {
        return false;
      }
      if (status !== "all" && employee.status !== status) return false;
      if (!q) return true;
      return (
        employee.name.toLowerCase().includes(q) ||
        employee.code.toLowerCase().includes(q) ||
        employee.jobTitle.toLowerCase().includes(q)
      );
    });
  }, [locationId, branchId, department, status, query]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="کارمندان"
        description="پرسنل آنلاین تحریر به‌تفکیک شعبه محل خدمت"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="کل کارمندان"
          value={formatNumber(filtered.length)}
          icon={UsersRound}
          accent="teal"
        />
        <StatCard
          title="فعال"
          value={formatNumber(
            filtered.filter((e) => e.status === "active").length,
          )}
          icon={UsersRound}
          accent="blue"
        />
        <StatCard
          title="جمع حقوق پایه"
          value={formatMoney(
            filtered
              .filter((e) => e.status !== "inactive")
              .reduce((s, e) => s + e.baseSalary, 0),
          )}
          icon={UsersRound}
          accent="amber"
        />
      </div>

      <Panel title="فهرست کارمندان" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو نام، کد، سمت..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={branchId}
            disabled={locationId !== "all"}
            onChange={(e) => setBranchId(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm disabled:opacity-60"
          >
            <option value="all">همه محل‌ها</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
          <select
            value={department}
            onChange={(e) =>
              setDepartment(e.target.value as EmployeeDepartment | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه دپارتمان‌ها</option>
            {(
              Object.keys(employeeDepartmentLabels) as EmployeeDepartment[]
            ).map((key) => (
              <option key={key} value={key}>
                {employeeDepartmentLabels[key]}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as EmployeeStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(Object.keys(employeeStatusLabels) as EmployeeStatus[]).map(
              (key) => (
                <option key={key} value={key}>
                  {employeeStatusLabels[key]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کد</th>
                <th className="px-3 py-2.5 text-right font-medium">نام</th>
                <th className="px-3 py-2.5 text-right font-medium">سمت</th>
                <th className="px-3 py-2.5 text-right font-medium">دپارتمان</th>
                <th className="px-3 py-2.5 text-right font-medium">محل خدمت</th>
                <th className="px-3 py-2.5 text-right font-medium">استخدام</th>
                <th className="px-3 py-2.5 text-right font-medium">حقوق پایه</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((employee) => (
                <tr key={employee.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-500">
                    {employee.code}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">
                      {employee.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {employee.mobile}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {employee.jobTitle}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {employeeDepartmentLabels[employee.department]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(employee.locationId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">
                    {formatJalaliShort(employee.hireDate)}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(employee.baseSalary, false)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={statusVariant[employee.status]}>
                      {employeeStatusLabels[employee.status]}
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
