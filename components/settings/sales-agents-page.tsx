"use client";

import { useMemo, useState } from "react";
import {
  FileSpreadsheet,
  FileText,
  Pencil,
  Percent,
  Plus,
  Search,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import { getLocationName, locations } from "@/lib/data/locations";
import { salesCommissionAgents as initialAgents } from "@/lib/data/users";
import type { Channel, LocationId, SalesCommissionAgent, UserStatus } from "@/lib/types";
import { formatMoney, formatNumber } from "@/lib/utils/format";

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function SalesAgentsPage() {
  const [rows, setRows] = useState(initialAgents);
  const [query, setQuery] = useState("");
  const [channel, setChannel] = useState<Channel | "all">("all");
  const [status, setStatus] = useState<UserStatus | "all">("all");
  const [toast, setToast] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SalesCommissionAgent | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<SalesCommissionAgent | null>(
    null,
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    address: "",
    commissionPercent: "3",
    locationId: "LOC-ON" as LocationId,
    channel: "wholesale" as Channel,
    status: "active" as UserStatus,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((agent) => {
      if (channel !== "all" && agent.channel !== channel) return false;
      if (status !== "all" && agent.status !== status) return false;
      if (!q) return true;
      return (
        agent.name.toLowerCase().includes(q) ||
        agent.mobile.includes(q) ||
        (agent.email?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [rows, query, channel, status]);

  const active = rows.filter((a) => a.status === "active");
  const monthSales = active.reduce((s, a) => s + a.monthSales, 0);
  const commission = active.reduce(
    (s, a) => s + Math.round((a.monthSales * a.commissionPercent) / 100),
    0,
  );

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      email: "",
      mobile: "",
      address: "",
      commissionPercent: "3",
      locationId: "LOC-ON",
      channel: "wholesale",
      status: "active",
    });
    setOpen(true);
  };

  const openEdit = (agent: SalesCommissionAgent) => {
    setEditing(agent);
    setForm({
      name: agent.name,
      email: agent.email ?? "",
      mobile: agent.mobile,
      address: agent.address ?? "",
      commissionPercent: String(agent.commissionPercent),
      locationId: agent.locationId,
      channel: agent.channel,
      status: agent.status,
    });
    setOpen(true);
  };

  const save = () => {
    if (!form.name.trim() || !form.mobile.trim()) return;
    const percent = Number(form.commissionPercent) || 0;
    if (editing) {
      setRows((prev) =>
        prev.map((row) =>
          row.id === editing.id
            ? {
                ...row,
                name: form.name.trim(),
                email: form.email.trim() || undefined,
                mobile: form.mobile.trim(),
                address: form.address.trim() || undefined,
                commissionPercent: percent,
                locationId: form.locationId,
                channel: form.channel,
                status: form.status,
              }
            : row,
        ),
      );
      showToast("نماینده به‌روز شد (دمو)");
    } else {
      setRows((prev) => [
        ...prev,
        {
          id: `sa_${Date.now()}`,
          name: form.name.trim(),
          email: form.email.trim() || undefined,
          mobile: form.mobile.trim(),
          address: form.address.trim() || undefined,
          commissionPercent: percent,
          monthSales: 0,
          assignedCustomers: 0,
          locationId: form.locationId,
          channel: form.channel,
          status: form.status,
        },
      ]);
      showToast("نماینده جدید ثبت شد (دمو)");
    }
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="نمایندگان فروش"
        description="پورسانت نمایندگان — عمده، آنلاین و فروش حضوری شعب"
        actions={
          <div className="flex flex-wrap gap-2">
            <HeaderButton
              variant="secondary"
              onClick={() => showToast("خروجی CSV آماده شد (دمو)")}
            >
              <FileText className="ml-1.5 size-4" />
              CSV
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() => showToast("خروجی Excel آماده شد (دمو)")}
            >
              <FileSpreadsheet className="ml-1.5 size-4" />
              Excel
            </HeaderButton>
            <HeaderButton onClick={openCreate}>
              <Plus className="ml-1.5 size-4" />
              افزودن
            </HeaderButton>
          </div>
        }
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
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو نام، موبایل یا ایمیل..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as Channel | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه کانال‌ها</option>
            <option value="online">آنلاین</option>
            <option value="instore">حضوری</option>
            <option value="wholesale">عمده</option>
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
                <th className="px-3 py-2.5 text-right font-medium">ایمیل</th>
                <th className="px-3 py-2.5 text-right font-medium">شماره تماس</th>
                <th className="px-3 py-2.5 text-right font-medium">آدرس</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">
                  پورسانت (%)
                </th>
                <th className="px-3 py-2.5 text-right font-medium">فروش ماه</th>
                <th className="px-3 py-2.5 text-right font-medium">کمیسیون</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((agent) => (
                <tr key={agent.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {agent.name}
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">
                    {agent.email ?? "—"}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-600">
                    {agent.mobile}
                  </td>
                  <td className="max-w-36 truncate px-3 py-2.5 text-slate-600">
                    {agent.address ?? "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <ChannelBadge channel={agent.channel} />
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
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={agent.status === "active" ? "success" : "muted"}
                    >
                      {agent.status === "active" ? "فعال" : "غیرفعال"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="ویرایش"
                        onClick={() => openEdit(agent)}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-teal-700"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        title="حذف"
                        onClick={() => setConfirmDelete(agent)}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={11}
                    className="px-3 py-8 text-center text-sm text-slate-500"
                  >
                    نماینده‌ای یافت نشد
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "ویرایش نماینده فروش" : "افزودن نماینده فروش"}
        className="max-w-lg"
      >
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">نام *</span>
            <input
              className={field}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">ایمیل</span>
            <input
              className={field}
              value={form.email}
              onChange={(e) =>
                setForm((f) => ({ ...f, email: e.target.value }))
              }
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">شماره تماس *</span>
            <input
              className={field}
              value={form.mobile}
              onChange={(e) =>
                setForm((f) => ({ ...f, mobile: e.target.value }))
              }
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">آدرس</span>
            <input
              className={field}
              value={form.address}
              onChange={(e) =>
                setForm((f) => ({ ...f, address: e.target.value }))
              }
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">
              درصد پورسانت فروش (%)
            </span>
            <input
              type="number"
              step="0.1"
              className={field}
              value={form.commissionPercent}
              onChange={(e) =>
                setForm((f) => ({ ...f, commissionPercent: e.target.value }))
              }
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">کانال</span>
            <select
              className={field}
              value={form.channel}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  channel: e.target.value as Channel,
                }))
              }
            >
              {(Object.keys(channelLabels) as Channel[]).map((c) => (
                <option key={c} value={c}>
                  {channelLabels[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">محل</span>
            <select
              className={field}
              value={form.locationId}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  locationId: e.target.value as LocationId,
                }))
              }
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">وضعیت</span>
            <select
              className={field}
              value={form.status}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  status: e.target.value as UserStatus,
                }))
              }
            >
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <HeaderButton variant="secondary" onClick={() => setOpen(false)}>
              انصراف
            </HeaderButton>
            <HeaderButton onClick={save}>ذخیره</HeaderButton>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="حذف نماینده"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              «{confirmDelete.name}» حذف شود؟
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
                onClick={() => {
                  setRows((prev) =>
                    prev.filter((r) => r.id !== confirmDelete.id),
                  );
                  setConfirmDelete(null);
                  showToast("نماینده حذف شد (دمو)");
                }}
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
