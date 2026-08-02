"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ClipboardList, Plus, Search, Warehouse } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  getCountStats,
  inventoryCountStatusLabels,
  inventoryCounts,
} from "@/lib/data/inventory";
import { getLocationName, locations } from "@/lib/data/locations";
import type { InventoryCountStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant: Record<
  InventoryCountStatus,
  "muted" | "info" | "warning" | "success" | "danger"
> = {
  draft: "muted",
  counting: "info",
  review: "warning",
  approved: "success",
  cancelled: "danger",
};

export function InventoryCountsPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<InventoryCountStatus | "all">("all");
  const [branchId, setBranchId] = useState("all");
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const loc = locationId !== "all" ? locationId : branchId;
    return inventoryCounts
      .filter((count) => {
        if (loc !== "all" && count.locationId !== loc) return false;
        if (status !== "all" && count.status !== status) return false;
        if (!q) return true;
        return (
          count.refNo.toLowerCase().includes(q) ||
          count.createdBy.toLowerCase().includes(q) ||
          count.note?.toLowerCase().includes(q) ||
          getLocationName(count.locationId).includes(query.trim())
        );
      })
      .sort((a, b) => +new Date(b.startedAt) - +new Date(a.startedAt));
  }, [locationId, branchId, status, query]);

  const openCounts = filtered.filter(
    (count) =>
      count.status === "counting" ||
      count.status === "review" ||
      count.status === "draft",
  ).length;

  const varianceValue = filtered.reduce((sum, count) => {
    const stats = getCountStats(count);
    return sum + Math.abs(stats.netValue);
  }, 0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="انبارگردانی"
        description="دوره‌های شمارش موجودی به‌تفکیک شعبه، مغایرت و تأیید نهایی"
        actions={
          <HeaderButton
            onClick={() => {
              setToast("دوره انبارگردانی جدید ایجاد شد (دمو)");
              window.setTimeout(() => setToast(null), 2000);
            }}
          >
            <Plus className="ml-1.5 size-4" />
            دوره جدید
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="دوره‌ها"
          value={formatNumber(filtered.length)}
          icon={Warehouse}
          accent="teal"
        />
        <StatCard
          title="باز / در جریان"
          value={formatNumber(openCounts)}
          icon={ClipboardList}
          accent="amber"
        />
        <StatCard
          title="تأیید‌شده"
          value={formatNumber(
            filtered.filter((count) => count.status === "approved").length,
          )}
          icon={ClipboardList}
          accent="blue"
        />
        <StatCard
          title="قدر مطلق مغایرت"
          value={formatMoney(varianceValue)}
          icon={Warehouse}
          accent="slate"
        />
      </div>

      <Panel title="فهرست دوره‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو مرجع، مسئول، محل..."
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
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as InventoryCountStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(
              Object.keys(inventoryCountStatusLabels) as InventoryCountStatus[]
            ).map((key) => (
              <option key={key} value={key}>
                {inventoryCountStatusLabels[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">مرجع</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">شروع</th>
                <th className="px-3 py-2.5 text-right font-medium">اقلام</th>
                <th className="px-3 py-2.5 text-right font-medium">مغایرت</th>
                <th className="px-3 py-2.5 text-right font-medium">مسئول</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((count) => {
                const stats = getCountStats(count);
                return (
                  <tr key={count.id} className="hover:bg-slate-50/80">
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-slate-800">
                        {count.refNo}
                      </div>
                      {count.note && (
                        <div className="text-xs text-slate-500">
                          {count.note}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {getLocationName(count.locationId)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatJalaliShort(count.startedAt)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-700">
                      {formatNumber(count.itemCount)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-700">
                      {formatNumber(stats.varianceLines)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {count.createdBy}
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge variant={statusVariant[count.status]}>
                        {inventoryCountStatusLabels[count.status]}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5">
                      <Link
                        href={`/inventory/${count.id}`}
                        className="text-xs font-medium text-teal-700 hover:underline"
                      >
                        شمارش / جزئیات
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    دوره‌ای یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
