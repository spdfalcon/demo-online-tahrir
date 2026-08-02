"use client";

import { useMemo, useState } from "react";
import { FileText, Plus, Search } from "lucide-react";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import type { SaleDocument } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

export function SaleDocumentsPage({
  kind,
  rows,
  createHref,
}: {
  kind: "draft" | "quotation";
  rows: SaleDocument[];
  createHref: string;
}) {
  const { locationId, channel } = useWorkspace();
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const title = kind === "draft" ? "پیش‌نویس‌ها" : "فاکتورهای مظنه";
  const description =
    kind === "draft"
      ? "فاکتورهای ناتمام قابل تکمیل و تبدیل به فروش نهایی"
      : "پیشنهاد قیمت به مشتریان عمده و سازمانی";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (locationId !== "all" && row.locationId !== locationId) return false;
      if (channel !== "all" && row.channel !== channel) return false;
      if (!q) return true;
      return (
        row.invoiceNo.toLowerCase().includes(q) ||
        row.customer.toLowerCase().includes(q)
      );
    });
  }, [rows, locationId, channel, query]);

  const total = filtered.reduce((sum, row) => sum + row.amount, 0);

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            <HeaderButton href="/sells" variant="secondary">
              فروش‌ها
            </HeaderButton>
            <HeaderButton href={createHref}>
              <Plus className="ml-1.5 size-4" />
              {kind === "draft" ? "پیش‌نویس جدید" : "مظنه جدید"}
            </HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard
          title="تعداد"
          value={formatNumber(filtered.length)}
          icon={FileText}
          accent="teal"
        />
        <StatCard
          title="جمع مبلغ"
          value={formatMoney(total)}
          icon={FileText}
          accent="blue"
        />
      </div>

      <Panel title={title} bodyClassName="space-y-4">
        <label className="relative block max-w-md">
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
          />
        </label>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">شماره</th>
                <th className="px-3 py-2.5 text-right font-medium">مشتری</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">اقلام</th>
                <th className="px-3 py-2.5 text-right font-medium">مبلغ</th>
                {kind === "quotation" && (
                  <th className="px-3 py-2.5 text-right font-medium">انقضا</th>
                )}
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">
                      {row.invoiceNo}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatJalaliShort(row.date)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">{row.customer}</td>
                  <td className="px-3 py-2.5">
                    <ChannelBadge channel={row.channel} />
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(row.locationId)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {formatNumber(row.itemCount)}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums">
                    {formatMoney(row.amount, false)}
                  </td>
                  {kind === "quotation" && (
                    <td className="px-3 py-2.5 text-slate-600">
                      {row.expiresAt ? formatJalaliShort(row.expiresAt) : "—"}
                    </td>
                  )}
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setToast(
                          kind === "draft"
                            ? `${row.invoiceNo} به فروش نهایی تبدیل شد (دمو)`
                            : `${row.invoiceNo} به فاکتور فروش تبدیل شد (دمو)`,
                        );
                        window.setTimeout(() => setToast(null), 2200);
                      }}
                      className="text-xs font-medium text-teal-700 hover:underline"
                    >
                      تبدیل به فروش
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={kind === "quotation" ? 8 : 7}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    موردی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {filtered.some((row) => row.note) && (
          <div className="flex flex-wrap gap-2">
            {filtered
              .filter((row) => row.note)
              .slice(0, 3)
              .map((row) => (
                <Badge key={row.id} variant="muted">
                  {row.invoiceNo}: {row.note}
                </Badge>
              ))}
          </div>
        )}
      </Panel>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
