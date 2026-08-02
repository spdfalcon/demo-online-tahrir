"use client";

import { useMemo, useState } from "react";
import { Percent, Plus, Search, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import { discountStatusLabels, discounts } from "@/lib/data/sale-extras";
import type { Discount } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant = {
  active: "success",
  scheduled: "info",
  expired: "muted",
} as const;

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function DiscountsPage() {
  const { locationId, channel } = useWorkspace();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return discounts.filter((item) => {
      if (
        locationId !== "all" &&
        item.locationId !== "all" &&
        item.locationId !== locationId
      ) {
        return false;
      }
      if (
        channel !== "all" &&
        item.channel !== "all" &&
        item.channel !== channel
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q)
      );
    });
  }, [locationId, channel, query]);

  const active = filtered.filter((item) => item.status === "active").length;

  return (
    <div className="space-y-4">
      <PageHeader
        title="تخفیفات"
        description="کدهای تخفیف سایت و پیشنهادهای شعبه‌ای"
        actions={
          <HeaderButton onClick={() => setOpen(true)}>
            <Plus className="ml-1.5 size-4" />
            تخفیف جدید
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="تعداد تخفیف"
          value={formatNumber(filtered.length)}
          icon={Tag}
          accent="teal"
        />
        <StatCard
          title="فعال"
          value={formatNumber(active)}
          icon={Percent}
          accent="blue"
        />
        <StatCard
          title="کل استفاده"
          value={formatNumber(
            filtered.reduce((sum, item) => sum + item.usedCount, 0),
          )}
          icon={Tag}
          accent="amber"
        />
      </div>

      <Panel title="فهرست تخفیفات" bodyClassName="space-y-4">
        <label className="relative block max-w-md">
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو کد یا عنوان..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
          />
        </label>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کد</th>
                <th className="px-3 py-2.5 text-right font-medium">عنوان</th>
                <th className="px-3 py-2.5 text-right font-medium">مقدار</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">بازه</th>
                <th className="px-3 py-2.5 text-right font-medium">استفاده</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <DiscountRow key={item.id} item={item} />
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    تخفیفی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal open={open} onClose={() => setOpen(false)} title="تخفیف جدید">
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
            setToast("تخفیف ذخیره شد (دمو)");
            window.setTimeout(() => setToast(null), 2200);
          }}
        >
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              کد
            </span>
            <input className={field} required placeholder="SUMMER10" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              عنوان
            </span>
            <input className={field} required />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                نوع
              </span>
              <select className={field} defaultValue="percent">
                <option value="percent">درصدی</option>
                <option value="amount">مبلغی</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                مقدار
              </span>
              <input type="number" min={1} className={field} required />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <HeaderButton variant="secondary" onClick={() => setOpen(false)}>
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

function DiscountRow({ item }: { item: Discount }) {
  return (
    <tr className="hover:bg-slate-50/80">
      <td className="px-3 py-2.5 font-mono text-xs font-semibold text-teal-800">
        {item.code}
      </td>
      <td className="px-3 py-2.5 text-slate-800">{item.name}</td>
      <td className="px-3 py-2.5 tabular-nums text-slate-700">
        {item.type === "percent"
          ? `٪${formatNumber(item.value)}`
          : formatMoney(item.value, false)}
      </td>
      <td className="px-3 py-2.5">
        {item.channel === "all" ? (
          <Badge variant="muted">همه کانال‌ها</Badge>
        ) : (
          <ChannelBadge channel={item.channel} />
        )}
      </td>
      <td className="px-3 py-2.5 text-slate-600">
        {item.locationId === "all"
          ? "همه محل‌ها"
          : getLocationName(item.locationId)}
      </td>
      <td className="px-3 py-2.5 text-xs text-slate-500">
        {formatJalaliShort(item.startsAt)} تا {formatJalaliShort(item.endsAt)}
      </td>
      <td className="px-3 py-2.5 tabular-nums text-slate-700">
        {formatNumber(item.usedCount)} / {formatNumber(item.usageLimit)}
      </td>
      <td className="px-3 py-2.5">
        <Badge variant={statusVariant[item.status]}>
          {discountStatusLabels[item.status]}
        </Badge>
      </td>
    </tr>
  );
}
