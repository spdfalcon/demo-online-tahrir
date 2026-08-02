"use client";

import Link from "next/link";
import {
  CalendarClock,
  Funnel,
  Headset,
  Megaphone,
  Target,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import {
  crmCampaigns,
  crmFollowUps,
  crmLeadStatusLabels,
  crmTickets,
  getCrmFunnel,
} from "@/lib/data/crm";
import { getLocationName } from "@/lib/data/locations";
import {
  formatJalaliDateTime,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

export function CrmDashboard() {
  const funnel = getCrmFunnel();
  const todayFollowUps = crmFollowUps.filter(
    (item) => item.dueAt.startsWith("2026-08-02") && item.status !== "done",
  );
  const openTickets = crmTickets.filter(
    (item) => item.status === "open" || item.status === "pending",
  );
  const runningCampaigns = crmCampaigns.filter(
    (item) => item.status === "running",
  );
  const pipelineValue = funnel
    .filter((row) => row.status !== "lost" && row.status !== "won")
    .reduce((sum, row) => sum + row.value, 0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="داشبورد CRM"
        description="قیف فروش، پیگیری‌های امروز و تیکت‌های پشتیبانی سفارش آنلاین"
        actions={
          <>
            <HeaderButton href="/crm/leads" variant="secondary">
              سرنخ‌ها
            </HeaderButton>
            <HeaderButton href="/crm/tickets">تیکت‌ها</HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="ارزش قیف باز"
          value={formatMoney(pipelineValue)}
          icon={Funnel}
          accent="teal"
        />
        <StatCard
          title="پیگیری امروز"
          value={formatNumber(todayFollowUps.length)}
          icon={CalendarClock}
          accent="amber"
        />
        <StatCard
          title="تیکت باز"
          value={formatNumber(openTickets.length)}
          icon={Headset}
          accent="rose"
        />
        <StatCard
          title="کمپین فعال"
          value={formatNumber(runningCampaigns.length)}
          icon={Megaphone}
          accent="blue"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="قیف فروش"
          description="وضعیت سرنخ‌ها"
          className="xl:col-span-2"
          bodyClassName="h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={funnel}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} width={28} />
              <Tooltip
                formatter={(value) => formatNumber(Number(value ?? 0))}
                labelFormatter={(label) => String(label)}
              />
              <Bar dataKey="count" name="تعداد" fill="#0f766e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="خلاصه قیف" bodyClassName="space-y-2">
          {funnel.map((row) => (
            <div
              key={row.status}
              className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm"
            >
              <div>
                <p className="font-medium text-slate-800">{row.label}</p>
                <p className="text-xs text-slate-500">
                  {formatMoney(row.value, false)}
                </p>
              </div>
              <span className="tabular-nums font-semibold text-slate-900">
                {formatNumber(row.count)}
              </span>
            </div>
          ))}
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="پیگیری‌های امروز"
          action={
            <Link
              href="/crm/follow-ups"
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              همه پیگیری‌ها
            </Link>
          }
          bodyClassName="space-y-2"
        >
          {todayFollowUps.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-100 px-3 py-2 text-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-slate-800">
                    {item.customerName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">{item.note}</p>
                </div>
                <Badge
                  variant={item.status === "overdue" ? "danger" : "warning"}
                >
                  {item.status === "overdue" ? "معوق" : "امروز"}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {item.owner} · {formatJalaliDateTime(item.dueAt)}
              </p>
            </div>
          ))}
          {todayFollowUps.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-500">
              پیگیری بازی برای امروز نیست.
            </p>
          )}
        </Panel>

        <Panel
          title="تیکت‌های باز پشتیبانی"
          action={
            <Link
              href="/crm/tickets"
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              همه تیکت‌ها
            </Link>
          }
          bodyClassName="space-y-2"
        >
          {openTickets.slice(0, 5).map((ticket) => (
            <div
              key={ticket.id}
              className="rounded-lg border border-slate-100 px-3 py-2 text-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-slate-800">{ticket.subject}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {ticket.customerName}
                    {ticket.orderNo ? ` · ${ticket.orderNo}` : ""}
                  </p>
                </div>
                <Badge
                  variant={ticket.priority === "high" ? "danger" : "info"}
                >
                  {ticket.priority === "high" ? "بالا" : "متوسط"}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {channelLabels[ticket.channel]} ·{" "}
                {getLocationName(ticket.locationId)} · {ticket.assignee}
              </p>
            </div>
          ))}
        </Panel>
      </div>

      <Panel
        title="کمپین‌های فعال"
        action={
          <Link
            href="/crm/campaigns"
            className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
          >
            <Target className="size-3.5" />
            مدیریت کمپین
          </Link>
        }
        bodyClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کمپین</th>
                <th className="px-3 py-2.5 text-right font-medium">مخاطب</th>
                <th className="px-3 py-2.5 text-right font-medium">ارسال</th>
                <th className="px-3 py-2.5 text-right font-medium">تبدیل</th>
                <th className="px-3 py-2.5 text-right font-medium">بودجه</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {runningCampaigns.map((campaign) => (
                <tr key={campaign.id}>
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {campaign.name}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {formatNumber(campaign.audience)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {formatNumber(campaign.sentCount)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {formatNumber(campaign.conversionCount)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {formatMoney(campaign.budget, false)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <p className="text-xs text-slate-500">
        وضعیت‌های قیف:{" "}
        {Object.values(crmLeadStatusLabels).join(" · ")}
      </p>
    </div>
  );
}
