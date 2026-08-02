"use client";

import { useMemo, useState } from "react";
import { Headset, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import {
  crmTicketPriorityLabels,
  crmTicketStatusLabels,
  crmTickets,
} from "@/lib/data/crm";
import { getLocationName } from "@/lib/data/locations";
import type { CrmTicketPriority, CrmTicketStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliDateTime,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant: Record<
  CrmTicketStatus,
  "danger" | "warning" | "success" | "muted"
> = {
  open: "danger",
  pending: "warning",
  resolved: "success",
  closed: "muted",
};

const priorityVariant: Record<
  CrmTicketPriority,
  "muted" | "info" | "danger"
> = {
  low: "muted",
  medium: "info",
  high: "danger",
};

export function CrmTicketsPage() {
  const { locationId, channel } = useWorkspace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<CrmTicketStatus | "all">("all");
  const [priority, setPriority] = useState<CrmTicketPriority | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return crmTickets
      .filter((ticket) => {
        if (locationId !== "all" && ticket.locationId !== locationId) {
          return false;
        }
        if (channel !== "all" && ticket.channel !== channel) return false;
        if (status !== "all" && ticket.status !== status) return false;
        if (priority !== "all" && ticket.priority !== priority) return false;
        if (!q) return true;
        return (
          ticket.subject.toLowerCase().includes(q) ||
          ticket.customerName.toLowerCase().includes(q) ||
          ticket.orderNo?.toLowerCase().includes(q) ||
          ticket.assignee.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
  }, [locationId, channel, status, priority, query]);

  const openCount = filtered.filter(
    (ticket) => ticket.status === "open" || ticket.status === "pending",
  ).length;

  return (
    <div className="space-y-4">
      <PageHeader
        title="تیکت پشتیبانی"
        description="پشتیبانی سفارش آنلاین، ارسال و پرداخت"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="تیکت‌ها"
          value={formatNumber(filtered.length)}
          icon={Headset}
          accent="teal"
        />
        <StatCard
          title="باز / در انتظار"
          value={formatNumber(openCount)}
          icon={Headset}
          accent="rose"
        />
        <StatCard
          title="اولویت بالا"
          value={formatNumber(
            filtered.filter((ticket) => ticket.priority === "high").length,
          )}
          icon={Headset}
          accent="amber"
        />
      </div>

      <Panel title="فهرست تیکت‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو موضوع، مشتری، سفارش..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as CrmTicketStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(Object.keys(crmTicketStatusLabels) as CrmTicketStatus[]).map(
              (key) => (
                <option key={key} value={key}>
                  {crmTicketStatusLabels[key]}
                </option>
              ),
            )}
          </select>
          <select
            value={priority}
            onChange={(e) =>
              setPriority(e.target.value as CrmTicketPriority | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه اولویت‌ها</option>
            {(
              Object.keys(crmTicketPriorityLabels) as CrmTicketPriority[]
            ).map((key) => (
              <option key={key} value={key}>
                {crmTicketPriorityLabels[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">موضوع</th>
                <th className="px-3 py-2.5 text-right font-medium">مشتری</th>
                <th className="px-3 py-2.5 text-right font-medium">سفارش</th>
                <th className="px-3 py-2.5 text-right font-medium">دسته</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">مسئول</th>
                <th className="px-3 py-2.5 text-right font-medium">اولویت</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">به‌روزرسانی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">
                      {ticket.subject}
                    </div>
                    <div className="text-xs text-slate-500">
                      {getLocationName(ticket.locationId)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {ticket.customerName}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-500">
                    {ticket.orderNo ?? "—"}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {ticket.category}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {channelLabels[ticket.channel]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {ticket.assignee}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={priorityVariant[ticket.priority]}>
                      {crmTicketPriorityLabels[ticket.priority]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={statusVariant[ticket.status]}>
                      {crmTicketStatusLabels[ticket.status]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">
                    {formatJalaliDateTime(ticket.updatedAt)}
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
