"use client";

import { useMemo, useState } from "react";
import { Percent, Plus, Users } from "lucide-react";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { customers } from "@/lib/data/customers";
import { getCustomerGroupsWithCounts } from "@/lib/data/contacts-stats";
import { getLocationName } from "@/lib/data/locations";
import type { CustomerGroupId } from "@/lib/types";
import { formatMoney, formatNumber } from "@/lib/utils/format";

export function CustomerGroupsPage() {
  const groups = useMemo(() => getCustomerGroupsWithCounts(), []);
  const [selectedId, setSelectedId] = useState<CustomerGroupId | null>(null);

  const selected = groups.find((group) => group.id === selectedId) ?? null;
  const members = selectedId
    ? customers.filter((customer) => customer.groupId === selectedId)
    : [];

  const totals = useMemo(() => {
    return {
      groups: groups.length,
      members: groups.reduce((sum, group) => sum + group.memberCount, 0),
      purchase: groups.reduce((sum, group) => sum + group.totalPurchase, 0),
      avgDiscount:
        groups.reduce((sum, group) => sum + group.defaultDiscount, 0) /
        groups.length,
    };
  }, [groups]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="گروه‌های مشتریان"
        description="دسته‌بندی خرد، عمده، مدرسه و سازمانی با تخفیف پیش‌فرض"
        actions={
          <>
            <HeaderButton href="/contacts?type=customer" variant="secondary">
              فهرست مشتریان
            </HeaderButton>
            <HeaderButton>
              <Plus className="ml-1.5 size-4" />
              گروه جدید
            </HeaderButton>
          </>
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
          title="مجموع خرید گروه‌ها"
          value={formatMoney(totals.purchase)}
          icon={Users}
          accent="slate"
        />
        <StatCard
          title="میانگین تخفیف"
          value={`٪${formatNumber(Number(totals.avgDiscount.toFixed(1)))}`}
          icon={Percent}
          accent="amber"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {groups.map((group) => (
          <Panel
            key={group.id}
            title={group.name}
            description={group.description}
            action={
              <button
                type="button"
                onClick={() => setSelectedId(group.id)}
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                مشاهده اعضا
              </button>
            }
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <ChannelBadge channel={group.targetChannel} />
                <Badge variant="muted">
                  تخفیف پیش‌فرض ٪{formatNumber(group.defaultDiscount)}
                </Badge>
                <span
                  className="inline-flex size-2.5 rounded-full"
                  style={{ backgroundColor: group.color }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 text-sm">
                <Metric label="اعضا" value={formatNumber(group.memberCount)} />
                <Metric
                  label="خرید"
                  value={formatMoney(group.totalPurchase, false)}
                />
                <Metric
                  label="مانده"
                  value={formatMoney(group.receivable, false)}
                />
              </div>
            </div>
          </Panel>
        ))}
      </div>

      <Panel
        title="جدول گروه‌ها"
        description="خلاصه عملکرد هر گروه مشتری"
        bodyClassName="overflow-x-auto p-0"
      >
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-2.5 text-right font-medium">گروه</th>
              <th className="px-4 py-2.5 text-right font-medium">کانال هدف</th>
              <th className="px-4 py-2.5 text-right font-medium">تخفیف</th>
              <th className="px-4 py-2.5 text-right font-medium">اعضا</th>
              <th className="px-4 py-2.5 text-right font-medium">مجموع خرید</th>
              <th className="px-4 py-2.5 text-right font-medium">مانده</th>
              <th className="px-4 py-2.5 text-right font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {groups.map((group) => (
              <tr key={group.id} className="hover:bg-slate-50/80">
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2 font-medium text-slate-800">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: group.color }}
                    />
                    {group.name}
                  </div>
                </td>
                <td className="px-4 py-2.5">
                  <ChannelBadge channel={group.targetChannel} />
                </td>
                <td className="px-4 py-2.5 tabular-nums text-slate-700">
                  ٪{formatNumber(group.defaultDiscount)}
                </td>
                <td className="px-4 py-2.5 tabular-nums text-slate-700">
                  {formatNumber(group.memberCount)}
                </td>
                <td className="px-4 py-2.5 font-medium tabular-nums text-slate-800">
                  {formatMoney(group.totalPurchase, false)}
                </td>
                <td className="px-4 py-2.5 tabular-nums text-amber-700">
                  {formatMoney(group.receivable, false)}
                </td>
                <td className="px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedId(group.id)}
                    className="text-xs font-medium text-teal-700 hover:underline"
                  >
                    اعضا
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <Modal
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected ? `اعضای گروه ${selected.name}` : ""}
        className="max-w-2xl"
      >
        {selected && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 text-xs text-slate-500">
              <span>{formatNumber(members.length)} عضو</span>
              <span>·</span>
              <span>تخفیف ٪{formatNumber(selected.defaultDiscount)}</span>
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
                      <td className="px-3 py-2 text-slate-800">{member.name}</td>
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
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 font-semibold tabular-nums text-slate-800">{value}</p>
    </div>
  );
}
