"use client";

import { useMemo, useState } from "react";
import { Plus, Search, UserRound, UserCheck, UserX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import { getLocationName } from "@/lib/data/locations";
import { getRoleName, roles, users } from "@/lib/data/users";
import type { AppUser, Channel, RoleId, UserStatus } from "@/lib/types";
import {
  formatJalaliDateTime,
  formatNumber,
} from "@/lib/utils/format";

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function UsersPage() {
  const [query, setQuery] = useState("");
  const [roleId, setRoleId] = useState<RoleId | "all">("all");
  const [status, setStatus] = useState<UserStatus | "all">("all");
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [selected, setSelected] = useState<AppUser | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((user) => {
      if (roleId !== "all" && user.roleId !== roleId) return false;
      if (status !== "all" && user.status !== status) return false;
      if (!q) return true;
      return (
        user.name.toLowerCase().includes(q) ||
        user.username.toLowerCase().includes(q) ||
        getRoleName(user.roleId).includes(query.trim())
      );
    });
  }, [query, roleId, status]);

  const active = users.filter((user) => user.status === "active").length;

  const channelText = (channels: Array<Channel | "all">) =>
    channels.includes("all")
      ? "همه کانال‌ها"
      : channels.map((c) => channelLabels[c as Channel]).join("، ");

  return (
    <div className="space-y-4">
      <PageHeader
        title="کاربران"
        description="مدیریت دسترسی کاربران پنل آنلاین تحریر"
        actions={
          <HeaderButton onClick={() => setOpen(true)}>
            <Plus className="ml-1.5 size-4" />
            افزودن کاربر
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="کل کاربران"
          value={formatNumber(users.length)}
          icon={UserRound}
          accent="teal"
        />
        <StatCard
          title="فعال"
          value={formatNumber(active)}
          icon={UserCheck}
          accent="blue"
        />
        <StatCard
          title="غیرفعال"
          value={formatNumber(users.length - active)}
          icon={UserX}
          accent="slate"
        />
      </div>

      <Panel title="فهرست کاربران" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو نام یا نام کاربری..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={roleId}
            onChange={(e) => setRoleId(e.target.value as RoleId | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه نقش‌ها</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as UserStatus | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="inactive">غیرفعال</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">نام</th>
                <th className="px-3 py-2.5 text-right font-medium">نام کاربری</th>
                <th className="px-3 py-2.5 text-right font-medium">نقش</th>
                <th className="px-3 py-2.5 text-right font-medium">شعبه پیش‌فرض</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال دسترسی</th>
                <th className="px-3 py-2.5 text-right font-medium">آخرین ورود</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {user.name}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-500">
                    {user.username}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {getRoleName(user.roleId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(user.defaultLocationId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {channelText(user.accessChannels)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">
                    {formatJalaliDateTime(user.lastLoginAt)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={user.status === "active" ? "success" : "muted"}
                    >
                      {user.status === "active" ? "فعال" : "غیرفعال"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => setSelected(user)}
                      className="text-xs font-medium text-teal-700 hover:underline"
                    >
                      ویرایش
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={open || !!selected}
        onClose={() => {
          setOpen(false);
          setSelected(null);
        }}
        title={selected ? "ویرایش کاربر" : "افزودن کاربر"}
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setToast(
              selected
                ? "تغییرات کاربر ذخیره شد (دمو)"
                : "کاربر جدید ثبت شد (دمو)",
            );
            setOpen(false);
            setSelected(null);
            window.setTimeout(() => setToast(null), 2200);
          }}
        >
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">نام</span>
            <input
              className={field}
              defaultValue={selected?.name ?? ""}
              required
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">نام کاربری</span>
            <input
              className={field}
              defaultValue={selected?.username ?? ""}
              required
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">نقش</span>
            <select className={field} defaultValue={selected?.roleId ?? "cashier"}>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <HeaderButton
              variant="secondary"
              type="button"
              onClick={() => {
                setOpen(false);
                setSelected(null);
              }}
            >
              انصراف
            </HeaderButton>
            <HeaderButton type="submit">ذخیره</HeaderButton>
          </div>
        </form>
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
