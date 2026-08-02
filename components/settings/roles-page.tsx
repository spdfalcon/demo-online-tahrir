"use client";

import { useState } from "react";
import { Shield } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { permissionModules, roles } from "@/lib/data/users";
import type { RoleId } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export function RolesPage() {
  const [matrix, setMatrix] = useState(
    Object.fromEntries(
      roles.map((role) => [
        role.id,
        Object.fromEntries(
          permissionModules.map((module) => [
            module,
            role.permissions.includes(module),
          ]),
        ),
      ]),
    ) as Record<RoleId, Record<string, boolean>>,
  );
  const [toast, setToast] = useState<string | null>(null);

  const toggle = (roleId: RoleId, module: string) => {
    setMatrix((prev) => ({
      ...prev,
      [roleId]: {
        ...prev[roleId],
        [module]: !prev[roleId][module],
      },
    }));
    setToast("ماتریس دسترسی به‌روز شد (دمو)");
    window.setTimeout(() => setToast(null), 1800);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="نقش‌ها"
        description="ماتریس دسترسی ظاهری نقش‌های پنل"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="تعداد نقش"
          value={formatNumber(roles.length)}
          icon={Shield}
          accent="teal"
        />
        {roles.slice(0, 3).map((role) => (
          <StatCard
            key={role.id}
            title={role.name}
            value={formatNumber(role.userCount)}
            hint="کاربر"
            icon={Shield}
            accent="slate"
          />
        ))}
      </div>

      <Panel title="فهرست نقش‌ها" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">نقش</th>
                <th className="px-3 py-2.5 text-right font-medium">توضیح</th>
                <th className="px-3 py-2.5 text-right font-medium">کاربران</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roles.map((role) => (
                <tr key={role.id}>
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {role.name}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {role.description}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(role.userCount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel
        title="ماتریس دسترسی"
        description="با کلیک روی هر خانه می‌توانید دسترسی را در دمو تغییر دهید"
        bodyClassName="overflow-x-auto p-0"
      >
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="sticky right-0 bg-slate-50 px-3 py-2.5 text-right font-medium">
                ماژول
              </th>
              {roles.map((role) => (
                <th
                  key={role.id}
                  className="px-3 py-2.5 text-center font-medium whitespace-nowrap"
                >
                  {role.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {permissionModules.map((module) => (
              <tr key={module}>
                <td className="sticky right-0 bg-white px-3 py-2.5 font-medium text-slate-800">
                  {module}
                </td>
                {roles.map((role) => {
                  const checked = matrix[role.id][module];
                  return (
                    <td key={role.id} className="px-3 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => toggle(role.id, module)}
                        className={cn(
                          "inline-flex size-5 items-center justify-center rounded border text-[10px]",
                          checked
                            ? "border-teal-600 bg-teal-600 text-white"
                            : "border-slate-300 bg-white text-transparent",
                        )}
                        aria-label={`${role.name} · ${module}`}
                      >
                        ✓
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
