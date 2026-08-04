"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Shield, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  permissionModules,
  rolePermissionGroups,
  roles as initialRoles,
} from "@/lib/data/users";
import type { Role } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function RolesPage() {
  const [rows, setRows] = useState(initialRoles);
  const [matrix, setMatrix] = useState(
    Object.fromEntries(
      initialRoles.map((role) => [
        role.id,
        Object.fromEntries(
          permissionModules.map((module) => [
            module,
            role.permissions.includes(module),
          ]),
        ),
      ]),
    ) as Record<string, Record<string, boolean>>,
  );
  const [detailPerms, setDetailPerms] = useState(
    Object.fromEntries(
      initialRoles.map((role) => [
        role.id,
        new Set(role.permissionIds ?? []),
      ]),
    ) as Record<string, Set<string>>,
  );
  const [toast, setToast] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [draftPerms, setDraftPerms] = useState<Set<string>>(new Set());
  const [confirmDelete, setConfirmDelete] = useState<Role | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 1800);
  };

  const toggle = (roleId: string, module: string) => {
    setMatrix((prev) => ({
      ...prev,
      [roleId]: {
        ...prev[roleId],
        [module]: !prev[roleId][module],
      },
    }));
    showToast("ماتریس دسترسی به‌روز شد (دمو)");
  };

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setDraftPerms(new Set());
    setOpen(true);
  };

  const openEdit = (role: Role) => {
    setEditing(role);
    setName(role.name);
    setDescription(role.description);
    setDraftPerms(new Set(detailPerms[role.id] ?? role.permissionIds ?? []));
    setOpen(true);
  };

  const toggleDraft = (permId: string) => {
    setDraftPerms((prev) => {
      const next = new Set(prev);
      if (next.has(permId)) next.delete(permId);
      else next.add(permId);
      return next;
    });
  };

  const toggleGroup = (groupId: string) => {
    const group = rolePermissionGroups.find((g) => g.id === groupId);
    if (!group) return;
    const ids = group.permissions.map((p) => p.id);
    const allOn = ids.every((id) => draftPerms.has(id));
    setDraftPerms((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (allOn) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  };

  const saveRole = () => {
    if (!name.trim()) return;
    if (editing) {
      setRows((prev) =>
        prev.map((role) =>
          role.id === editing.id
            ? { ...role, name: name.trim(), description: description.trim() }
            : role,
        ),
      );
      setDetailPerms((prev) => ({
        ...prev,
        [editing.id]: new Set(draftPerms),
      }));
      showToast("نقش به‌روز شد (دمو)");
    } else {
      const id = `custom_${Date.now()}`;
      const role: Role = {
        id,
        name: name.trim(),
        description: description.trim() || "نقش سفارشی",
        userCount: 0,
        permissions: ["خانه"],
        permissionIds: [...draftPerms],
      };
      setRows((prev) => [...prev, role]);
      setDetailPerms((prev) => ({ ...prev, [id]: new Set(draftPerms) }));
      setMatrix((prev) => ({
        ...prev,
        [id]: Object.fromEntries(
          permissionModules.map((module) => [module, module === "خانه"]),
        ),
      }));
      showToast("نقش جدید ثبت شد (دمو)");
    }
    setOpen(false);
  };

  const removeRole = (role: Role) => {
    if (role.id === "admin") {
      showToast("نقش مدیر سیستم قابل حذف نیست");
      setConfirmDelete(null);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== role.id));
    setConfirmDelete(null);
    showToast("نقش حذف شد (دمو)");
  };

  const permissionCount = useMemo(
    () => rolePermissionGroups.reduce((s, g) => s + g.permissions.length, 0),
    [],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="نقش‌ها"
        description="نقش‌ها و مجوزهای جزئی — تفکیک دسترسی صندوق حضوری، فروش آنلاین و گزارش‌ها"
        actions={
          <HeaderButton onClick={openCreate}>
            <Plus className="ml-1.5 size-4" />
            افزودن نقش
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="تعداد نقش"
          value={formatNumber(rows.length)}
          icon={Shield}
          accent="teal"
        />
        <StatCard
          title="مجوزهای تعریف‌شده"
          value={formatNumber(permissionCount)}
          icon={Shield}
          accent="blue"
        />
        {rows.slice(0, 2).map((role) => (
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
                <th className="px-3 py-2.5 text-right font-medium">مجوزها</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((role) => {
                const count =
                  detailPerms[role.id]?.size ?? role.permissionIds?.length ?? 0;
                return (
                  <tr key={role.id} className="hover:bg-slate-50/80">
                    <td className="px-3 py-2.5 font-medium text-slate-800">
                      {role.name}
                      {role.id === "admin" && (
                        <Badge variant="info" className="mr-2">
                          سیستمی
                        </Badge>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {role.description}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-700">
                      {formatNumber(role.userCount)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-700">
                      {formatNumber(count)}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title="ویرایش"
                          onClick={() => openEdit(role)}
                          className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-teal-700"
                        >
                          <Pencil className="size-4" />
                        </button>
                        {role.id !== "admin" && (
                          <button
                            type="button"
                            title="حذف"
                            onClick={() => setConfirmDelete(role)}
                            className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel
        title="ماتریس دسترسی خلاصه"
        description="نمای سریع ماژول‌ها — برای جزئیات از ویرایش نقش استفاده کنید"
        bodyClassName="overflow-x-auto p-0"
      >
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="sticky right-0 bg-slate-50 px-3 py-2.5 text-right font-medium">
                ماژول
              </th>
              {rows.map((role) => (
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
                {rows.map((role) => {
                  const checked = matrix[role.id]?.[module] ?? false;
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

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? `ویرایش نقش · ${editing.name}` : "افزودن نقش"}
        className="max-h-[90vh] max-w-3xl overflow-hidden"
      >
        <div className="flex max-h-[calc(90vh-4rem)] flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1 block text-xs text-slate-600">نام نقش *</span>
              <input
                className={field}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1 block text-xs text-slate-600">توضیح</span>
              <input
                className={field}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pe-1">
            <p className="text-xs text-slate-500">
              مجوزها را گروهی انتخاب کنید. بخش «صندوق» برای شعب حضوری و «سایت
              آنلاین» برای کانال وب است.
            </p>
            {rolePermissionGroups.map((group) => {
              const ids = group.permissions.map((p) => p.id);
              const selectedCount = ids.filter((id) =>
                draftPerms.has(id),
              ).length;
              return (
                <div
                  key={group.id}
                  className="rounded-lg border border-slate-100 p-3"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className="text-sm font-semibold text-slate-800 hover:text-teal-700"
                    >
                      {group.label}
                    </button>
                    <Badge variant="muted">
                      {formatNumber(selectedCount)} /{" "}
                      {formatNumber(ids.length)}
                    </Badge>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {group.permissions.map((perm) => (
                      <label
                        key={perm.id}
                        className="flex items-center gap-2 text-xs text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={draftPerms.has(perm.id)}
                          onChange={() => toggleDraft(perm.id)}
                          className="size-3.5 rounded border-slate-300 text-teal-700"
                        />
                        {perm.label}
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <HeaderButton variant="secondary" onClick={() => setOpen(false)}>
              انصراف
            </HeaderButton>
            <HeaderButton onClick={saveRole}>ذخیره</HeaderButton>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="حذف نقش"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              نقش «{confirmDelete.name}» حذف شود؟
            </p>
            <div className="flex justify-end gap-2">
              <HeaderButton
                variant="secondary"
                onClick={() => setConfirmDelete(null)}
              >
                انصراف
              </HeaderButton>
              <button
                type="button"
                onClick={() => removeRole(confirmDelete)}
                className="inline-flex h-9 items-center rounded-lg bg-rose-600 px-3 text-sm font-medium text-white hover:bg-rose-700"
              >
                حذف
              </button>
            </div>
          </div>
        )}
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
