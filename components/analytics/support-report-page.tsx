"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Headphones } from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import { PieChartCard } from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import {
  buildSupportAnalyticsPayload,
  crmTicketPriorityLabels,
  getLocationName,
} from "@/lib/analytics/build-site-support-reports";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import { crmTicketStatusLabels } from "@/lib/data/crm";
import {
  formatJalaliShort,
  formatNumber,
} from "@/lib/utils/format";

export function SupportAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const [query, setQuery] = useState("");
  const data = useMemo(() => buildSupportAnalyticsPayload(filter), [filter]);

  const tickets = useMemo(() => {
    const q = query.trim();
    if (!q) return data.tickets;
    return data.tickets.filter(
      (t) =>
        t.subject.includes(q) ||
        t.customerName.includes(q) ||
        (t.orderNo?.includes(q) ?? false),
    );
  }, [data.tickets, query]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · پشتیبانی"
        description="تیکت‌های CRM، FAQ و پیام‌های تماس"
        actions={
          <>
            <HeaderButton href="/crm/tickets" variant="secondary">
              CRM تیکت
            </HeaderButton>
            <HeaderButton href="/analytics/ops/support" variant="secondary">
              عملیات پشتیبانی
            </HeaderButton>
          </>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={onFilterChange}
        title="فیلتر پشتیبانی"
        description="تیکت‌ها با کانال و شعبه فیلتر می‌شوند"
        showDateBasis={false}
      />

      {data.empty ? (
        <EmptyState
          title="تیکت یا پیامی در بازه نیست"
          description="بازه را گسترش دهید یا از CRM تیکت جدید بسازید."
        />
      ) : (
        <>
          <SectionPanel title="شاخص‌ها" icon={Headphones}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {data.kpis.map((kpi) => (
                <AnalyticsKpiCard
                  key={kpi.id}
                  title={kpi.title}
                  value={formatNumber(kpi.value)}
                  hint={kpi.hint}
                  accent={kpi.accent ?? "blue"}
                  icon={Headphones}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel title="وضعیت و کانال تیکت‌ها" icon={Headphones}>
            <div className="grid gap-3 lg:grid-cols-2">
              <PieChartCard title="وضعیت" data={data.ticketStatus} />
              <PieChartCard title="کانال" data={data.channelMix} />
            </div>
          </SectionPanel>

          <SectionPanel
            title="تیکت‌های CRM"
            description="منبع مشترک با ماژول CRM"
            icon={Headphones}
          >
            <div className="mb-3">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجو موضوع / مشتری / سفارش…"
                className="h-9 w-full max-w-md rounded-lg border border-slate-200 px-3 text-sm"
              />
            </div>
            {tickets.length === 0 ? (
              <EmptyState
                title="تیکتی یافت نشد"
                className="py-8"
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-right font-medium">
                        موضوع
                      </th>
                      <th className="px-3 py-2 text-right font-medium">
                        مشتری
                      </th>
                      <th className="px-3 py-2 text-right font-medium">
                        کانال
                      </th>
                      <th className="px-3 py-2 text-right font-medium">
                        شعبه
                      </th>
                      <th className="px-3 py-2 text-right font-medium">
                        اولویت
                      </th>
                      <th className="px-3 py-2 text-right font-medium">
                        وضعیت
                      </th>
                      <th className="px-3 py-2 text-right font-medium">
                        به‌روزرسانی
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tickets.map((t) => (
                      <tr key={t.id}>
                        <td className="px-3 py-2.5 font-medium">
                          <Link
                            href="/crm/tickets"
                            className="text-teal-800 hover:underline"
                          >
                            {t.subject}
                          </Link>
                        </td>
                        <td className="px-3 py-2.5">{t.customerName}</td>
                        <td className="px-3 py-2.5">
                          <ChannelBadge channel={t.channel} />
                        </td>
                        <td className="px-3 py-2.5 text-xs">
                          {getLocationName(t.locationId)}
                        </td>
                        <td className="px-3 py-2.5 text-xs">
                          {crmTicketPriorityLabels[t.priority]}
                        </td>
                        <td className="px-3 py-2.5 text-xs">
                          {crmTicketStatusLabels[t.status]}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          {formatJalaliShort(t.updatedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionPanel>

          <SectionPanel title="FAQ پربازدید" icon={Headphones}>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">سؤال</th>
                    <th className="px-3 py-2 text-right font-medium">دسته</th>
                    <th className="px-3 py-2 text-right font-medium">بازدید</th>
                    <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.faqs.map((f) => (
                    <tr key={f.id}>
                      <td className="px-3 py-2.5 font-medium">{f.question}</td>
                      <td className="px-3 py-2.5 text-xs">{f.category}</td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(f.views)}
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {f.published ? "منتشر" : "پیش‌نویس"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionPanel>

          <SectionPanel title="پیام‌های تماس" icon={Headphones}>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">نام</th>
                    <th className="px-3 py-2 text-right font-medium">موبایل</th>
                    <th className="px-3 py-2 text-right font-medium">موضوع</th>
                    <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                    <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.contacts.map((c) => (
                    <tr key={c.id}>
                      <td className="px-3 py-2.5 font-medium">{c.name}</td>
                      <td className="px-3 py-2.5 tabular-nums" dir="ltr">
                        {c.mobile}
                      </td>
                      <td className="px-3 py-2.5">{c.subject}</td>
                      <td className="px-3 py-2.5 text-xs">{c.status}</td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {formatJalaliShort(c.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionPanel>
        </>
      )}
    </div>
  );
}
