"use client";

import { useMemo, useState } from "react";
import { CalendarClock, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import {
  crmFollowUpStatusLabels,
  crmFollowUpTypeLabels,
  crmFollowUps,
} from "@/lib/data/crm";
import { getLocationName } from "@/lib/data/locations";
import type { CrmFollowUpStatus, CrmFollowUpType } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliDateTime,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant: Record<
  CrmFollowUpStatus,
  "warning" | "success" | "danger"
> = {
  pending: "warning",
  done: "success",
  overdue: "danger",
};

export function CrmFollowUpsPage() {
  const { locationId, channel } = useWorkspace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<CrmFollowUpStatus | "all">("all");
  const [type, setType] = useState<CrmFollowUpType | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return crmFollowUps
      .filter((item) => {
        if (locationId !== "all" && item.locationId !== locationId) return false;
        if (channel !== "all" && item.channel !== channel) return false;
        if (status !== "all" && item.status !== status) return false;
        if (type !== "all" && item.type !== type) return false;
        if (!q) return true;
        return (
          item.customerName.toLowerCase().includes(q) ||
          item.owner.toLowerCase().includes(q) ||
          item.note.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => +new Date(a.dueAt) - +new Date(b.dueAt));
  }, [locationId, channel, status, type, query]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="پیگیری‌ها"
        description="تماس، پیامک، ایمیل و مراجعه برای سرنخ‌ها و مشتریان"
        actions={
          <HeaderButton href="/crm/calendar" variant="secondary">
            تقویم پیگیری
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="کل پیگیری‌ها"
          value={formatNumber(filtered.length)}
          icon={CalendarClock}
          accent="teal"
        />
        <StatCard
          title="در انتظار"
          value={formatNumber(
            filtered.filter((item) => item.status === "pending").length,
          )}
          icon={CalendarClock}
          accent="amber"
        />
        <StatCard
          title="معوق"
          value={formatNumber(
            filtered.filter((item) => item.status === "overdue").length,
          )}
          icon={CalendarClock}
          accent="rose"
        />
      </div>

      <Panel title="فهرست پیگیری‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو مشتری، مسئول، یادداشت..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as CrmFollowUpStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(
              Object.keys(crmFollowUpStatusLabels) as CrmFollowUpStatus[]
            ).map((key) => (
              <option key={key} value={key}>
                {crmFollowUpStatusLabels[key]}
              </option>
            ))}
          </select>
          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value as CrmFollowUpType | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه انواع</option>
            {(Object.keys(crmFollowUpTypeLabels) as CrmFollowUpType[]).map(
              (key) => (
                <option key={key} value={key}>
                  {crmFollowUpTypeLabels[key]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">مشتری</th>
                <th className="px-3 py-2.5 text-right font-medium">نوع</th>
                <th className="px-3 py-2.5 text-right font-medium">موعد</th>
                <th className="px-3 py-2.5 text-right font-medium">مسئول</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">یادداشت</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {item.customerName}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {crmFollowUpTypeLabels[item.type]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {formatJalaliDateTime(item.dueAt)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{item.owner}</td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(item.locationId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {channelLabels[item.channel]}
                  </td>
                  <td className="max-w-xs px-3 py-2.5 text-slate-600">
                    {item.note}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={statusVariant[item.status]}>
                      {crmFollowUpStatusLabels[item.status]}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
