"use client";

import Link from "next/link";
import {
  CalendarOff,
  Clock3,
  UsersRound,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  attendanceRecords,
  employeeDepartmentLabels,
  employees,
  leaveRequests,
  payrollRows,
} from "@/lib/data/hrm";
import { getLocationName, locations } from "@/lib/data/locations";
import { formatMoney, formatNumber } from "@/lib/utils/format";

export function HrmDashboard() {
  const active = employees.filter((e) => e.status === "active");
  const today = attendanceRecords.filter((r) => r.date === "2026-08-02");
  const pendingLeaves = leaveRequests.filter((l) => l.status === "pending");
  const payrollTotal = payrollRows.reduce((s, r) => s + r.netPay, 0);

  const byLocation = locations
    .map((location) => ({
      name: location.name.replace("شعبه ", "").replace("فروشگاه ", ""),
      count: employees.filter(
        (employee) =>
          employee.locationId === location.id &&
          employee.status !== "inactive",
      ).length,
    }))
    .filter((row) => row.count > 0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="داشبورد منابع انسانی"
        description="خلاصه کارکنان، حضور امروز، مرخصی و حقوق شعب"
        actions={
          <>
            <HeaderButton href="/hrm/employees" variant="secondary">
              کارمندان
            </HeaderButton>
            <HeaderButton href="/hrm/payroll">حقوق و دستمزد</HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="کارمندان فعال"
          value={formatNumber(active.length)}
          icon={UsersRound}
          accent="teal"
        />
        <StatCard
          title="حضور امروز"
          value={formatNumber(
            today.filter((r) => r.status === "present" || r.status === "late")
              .length,
          )}
          hint={`${formatNumber(today.filter((r) => r.status === "late").length)} تأخیر`}
          icon={Clock3}
          accent="blue"
        />
        <StatCard
          title="مرخصی در انتظار"
          value={formatNumber(pendingLeaves.length)}
          icon={CalendarOff}
          accent="amber"
        />
        <StatCard
          title="خالص حقوق ماه"
          value={formatMoney(payrollTotal)}
          icon={Wallet}
          accent="slate"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="توزیع کارکنان per محل"
          className="xl:col-span-2"
          bodyClassName="h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byLocation}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} width={28} allowDecimals={false} />
              <Tooltip formatter={(value) => formatNumber(Number(value ?? 0))} />
              <Bar
                dataKey="count"
                name="کارمند"
                fill="#0f766e"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="مرخصی‌های در انتظار" bodyClassName="space-y-2">
          {pendingLeaves.map((leave) => (
            <div
              key={leave.id}
              className="rounded-lg border border-slate-100 px-3 py-2 text-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-slate-800">
                    {leave.employeeName}
                  </p>
                  <p className="text-xs text-slate-500">{leave.reason}</p>
                </div>
                <Badge variant="warning">{formatNumber(leave.days)} روز</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {getLocationName(leave.locationId)}
              </p>
            </div>
          ))}
          <Link
            href="/hrm/leaves"
            className="inline-block pt-1 text-xs font-medium text-teal-700 hover:underline"
          >
            مشاهده همه مرخصی‌ها
          </Link>
        </Panel>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="حضور امروز" bodyClassName="p-0">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کارمند</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">ورود</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {today.slice(0, 6).map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-2.5 text-slate-800">
                    {row.employeeName}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(row.locationId)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-600">
                    {row.checkIn ?? "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={
                        row.status === "present"
                          ? "success"
                          : row.status === "late"
                            ? "warning"
                            : row.status === "leave"
                              ? "info"
                              : "danger"
                      }
                    >
                      {row.status === "present"
                        ? "حاضر"
                        : row.status === "late"
                          ? "تأخیر"
                          : row.status === "leave"
                            ? "مرخصی"
                            : "غایب"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel title="دپارتمان‌ها" bodyClassName="space-y-2">
          {(
            Object.keys(employeeDepartmentLabels) as Array<
              keyof typeof employeeDepartmentLabels
            >
          ).map((key) => {
            const count = employees.filter(
              (employee) =>
                employee.department === key && employee.status !== "inactive",
            ).length;
            return (
              <div
                key={key}
                className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm"
              >
                <span className="text-slate-700">
                  {employeeDepartmentLabels[key]}
                </span>
                <span className="font-semibold tabular-nums text-slate-900">
                  {formatNumber(count)}
                </span>
              </div>
            );
          })}
        </Panel>
      </div>
    </div>
  );
}
