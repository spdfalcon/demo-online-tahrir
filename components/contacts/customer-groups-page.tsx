"use client";

import { useMemo, useState } from "react";
import {
  FileSpreadsheet,
  FileText,
  Pencil,
  Percent,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import { customers } from "@/lib/data/contacts-stats";
import {
  customerGroups as initialGroups,
  getCustomerGroupName,
} from "@/lib/data/customer-groups";
import { getLocationName } from "@/lib/data/locations";
import type { Channel, CustomerGroup, CustomerGroupId } from "@/lib/types";
import { formatMoney, formatNumber } from "@/lib/utils/format";

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

type GroupRow = CustomerGroup & {
  memberCount: number;
  totalPurchase: number;
  receivable: number;
};

function withCounts(groups: CustomerGroup[]): GroupRow[] {
  return groups.map((group) => ({
    ...group,
    memberCount: customers.filter((c) => c.groupId === group.id).length,
    totalPurchase: customers
      .filter((c) => c.groupId === group.id)
      .reduce((s, c) => s + c.totalPurchase, 0),
    receivable: customers
      .filter((c) => c.groupId === group.id)
      .reduce((s, c) => s + c.balance, 0),
  }));
}

export function CustomerGroupsPage() {
  const [rows, setRows] = useState(() => withCounts(initialGroups));
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<GroupRow | null>(null);
  const [selectedId, setSelectedId] = useState<CustomerGroupId | string | null>(
    null,
  );
  const [confirmDelete, setConfirmDelete] = useState<GroupRow | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    defaultDiscount: "0",
    targetChannel: "instore" as Channel,
    sellingPriceGroup: "",
    color: "#059669",
  });

  const selected = rows.find((g) => g.id === selectedId) ?? null;
  const members = selectedId
    ? customers.filter((c) => c.groupId === selectedId)
    : [];

  const totals = useMemo(
    () => ({
      groups: rows.length,
      members: rows.reduce((s, g) => s + g.memberCount, 0),
      purchase: rows.reduce((s, g) => s + g.totalPurchase, 0),
      avgDiscount:
        rows.reduce((s, g) => s + g.defaultDiscount, 0) / (rows.length || 1),
    }),
    [rows],
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2000);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      description: "",
      defaultDiscount: "0",
      targetChannel: "instore",
      sellingPriceGroup: "",
      color: "#059669",
    });
    setOpen(true);
  };

  const openEdit = (group: GroupRow) => {
    setEditing(group);
    setForm({
      name: group.name,
      description: group.description,
      defaultDiscount: String(group.defaultDiscount),
      targetChannel: group.targetChannel,
      sellingPriceGroup: group.sellingPriceGroup ?? "",
      color: group.color,
    });
    setOpen(true);
  };

  const save = () => {
    if (!form.name.trim()) return;
    const discount = Number(form.defaultDiscount) || 0;
    if (editing) {
      setRows((prev) =>
        withCounts(
          prev.map((g) =>
            g.id === editing.id
              ? {
                  ...g,
                  name: form.name.trim(),
                  description: form.description.trim(),
                  defaultDiscount: discount,
                  targetChannel: form.targetChannel,
                  sellingPriceGroup: form.sellingPriceGroup.trim() || undefined,
                  color: form.color,
                }
              : g,
          ),
        ),
      );
      showToast("گروه به‌روز شد (دمو)");
    } else {
      const id = `grp_${Date.now()}` as CustomerGroupId;
      const group: CustomerGroup = {
        id,
        name: form.name.trim(),
        description: form.description.trim() || "گروه سفارشی",
        defaultDiscount: discount,
        targetChannel: form.targetChannel,
        memberCount: 0,
        color: form.color,
        sellingPriceGroup: form.sellingPriceGroup.trim() || undefined,
      };
      setRows((prev) => withCounts([...prev, group]));
      showToast("گروه جدید ثبت شد (دمو)");
    }
    setOpen(false);
  };

  const remove = (group: GroupRow) => {
    if (["retail", "wholesale", "school", "org", "online"].includes(group.id)) {
      showToast("گروه‌های پایه سیستم قابل حذف نیستند");
      setConfirmDelete(null);
      return;
    }
    setRows((prev) => prev.filter((g) => g.id !== group.id));
    setConfirmDelete(null);
    showToast("گروه حذف شد (دمو)");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="گروه‌های مشتریان"
        description="دسته‌بندی مشتری با درصد محاسبه و گروه قیمت فروش — تفکیک آنلاین / حضوری / عمده"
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
            <HeaderButton href="/contacts?type=customer" variant="secondary">
              فهرست مشتریان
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
          title="تعداد گروه‌ها"
          value={formatNumber(totals.groups)}
          icon={Users}
          accent="teal"
        />
        <StatCard
          title="کل اعضا"
          value={formatNumber(totals.members)}
          icon={Users}
          accent="blue"
        />
        <StatCard
          title="مجموع خرید"
          value={formatMoney(totals.purchase)}
          icon={Users}
          accent="slate"
        />
        <StatCard
          title="میانگین درصد"
          value={`٪${formatNumber(Number(totals.avgDiscount.toFixed(1)))}`}
          icon={Percent}
          accent="amber"
        />
      </div>

      <Panel title="فهرست گروه‌ها" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">
                  نام گروه مشتری
                </th>
                <th className="px-3 py-2.5 text-right font-medium">
                  درصد محاسبه (%)
                </th>
                <th className="px-3 py-2.5 text-right font-medium">
                  گروه قیمت فروش
                </th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">اعضا</th>
                <th className="px-3 py-2.5 text-right font-medium">خرید</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((group) => (
                <tr key={group.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2 font-medium text-slate-800">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: group.color }}
                      />
                      {group.name}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {group.description}
                    </p>
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(group.defaultDiscount)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {group.sellingPriceGroup ?? "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <ChannelBadge channel={group.targetChannel} />
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(group.memberCount)}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(group.totalPurchase, false)}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="اعضا"
                        onClick={() => setSelectedId(group.id)}
                        className="rounded px-2 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
                      >
                        اعضا
                      </button>
                      <button
                        type="button"
                        title="ویرایش"
                        onClick={() => openEdit(group)}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-teal-700"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        title="حذف"
                        onClick={() => setConfirmDelete(group)}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? `ویرایش گروه · ${editing.name}` : "افزودن گروه مشتری"}
        className="max-w-lg"
      >
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">نام گروه *</span>
            <input
              className={field}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">توضیح</span>
            <input
              className={field}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">
              درصد محاسبه / تخفیف (%)
            </span>
            <input
              type="number"
              className={field}
              value={form.defaultDiscount}
              onChange={(e) =>
                setForm((f) => ({ ...f, defaultDiscount: e.target.value }))
              }
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">
              گروه قیمت فروش
            </span>
            <input
              className={field}
              value={form.sellingPriceGroup}
              onChange={(e) =>
                setForm((f) => ({ ...f, sellingPriceGroup: e.target.value }))
              }
              placeholder="مثلاً قیمت عمده"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">کانال هدف</span>
            <select
              className={field}
              value={form.targetChannel}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  targetChannel: e.target.value as Channel,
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
          <div className="flex justify-end gap-2 pt-2">
            <HeaderButton variant="secondary" onClick={() => setOpen(false)}>
              انصراف
            </HeaderButton>
            <HeaderButton onClick={save}>ذخیره</HeaderButton>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected ? `اعضای ${selected.name}` : ""}
        className="max-w-2xl"
      >
        {selected && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 text-xs text-slate-500">
              <Badge variant="muted">
                {getCustomerGroupName(selected.id)}
              </Badge>
              <span>{formatNumber(members.length)} عضو</span>
              <span>·</span>
              <span>درصد {formatNumber(selected.defaultDiscount)}٪</span>
            </div>
            <div className="max-h-80 overflow-y-auto rounded-lg border border-slate-100">
              <table className="min-w-full text-sm">
                <thead className="sticky top-0 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">نام</th>
                    <th className="px-3 py-2 text-right font-medium">کانال</th>
                    <th className="px-3 py-2 text-right font-medium">شعبه</th>
                    <th className="px-3 py-2 text-right font-medium">خرید</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {members.map((member) => (
                    <tr key={member.id}>
                      <td className="px-3 py-2 text-slate-800">
                        {member.name}
                      </td>
                      <td className="px-3 py-2">
                        <ChannelBadge channel={member.preferredChannel} />
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {getLocationName(member.registeredLocationId)}
                      </td>
                      <td className="px-3 py-2 tabular-nums text-slate-700">
                        {formatMoney(member.totalPurchase, false)}
                      </td>
                    </tr>
                  ))}
                  {members.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-3 py-8 text-center text-slate-500"
                      >
                        عضوی در این گروه نیست
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="حذف گروه"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              گروه «{confirmDelete.name}» حذف شود؟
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
                onClick={() => remove(confirmDelete)}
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
