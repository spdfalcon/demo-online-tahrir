"use client";

import { useState } from "react";
import { HelpCircle, MessageSquare, Ticket } from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import {
  contactMessages,
  faqItems,
} from "@/lib/data/analytics/site-support";
import {
  crmTicketStatusLabels,
  crmTickets,
} from "@/lib/data/crm";
import { formatJalaliShort } from "@/lib/utils/format";

type TabId = "tickets" | "faq" | "contact";

const TABS: Array<{ id: TabId; label: string; icon?: typeof Ticket }> = [
  { id: "tickets", label: "تیکت CRM", icon: Ticket },
  { id: "faq", label: "FAQ", icon: HelpCircle },
  { id: "contact", label: "تماس", icon: MessageSquare },
];

export function SupportOpsPage() {
  const [tab, setTab] = useState<TabId>("tickets");
  const [toast, setToast] = useState<string | null>(null);
  const [ticketStatus, setTicketStatus] = useState(() =>
    Object.fromEntries(crmTickets.map((t) => [t.id, t.status])),
  );
  const [faqs, setFaqs] = useState(() => [...faqItems]);
  const [contacts, setContacts] = useState(() => [...contactMessages]);

  function flash(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · پشتیبانی"
        description="تیکت، FAQ و پیام تماس — متصل به CRM"
        actions={
          <>
            <HeaderButton href="/crm/tickets" variant="secondary">
              CRM
            </HeaderButton>
            <HeaderButton href="/analytics/reports/support" variant="secondary">
              گزارش پشتیبانی
            </HeaderButton>
          </>
        }
      />

      {toast && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-800">
          {toast}
        </div>
      )}

      <OpsTabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "tickets" && (
        <Panel title="تیکت‌ها">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">موضوع</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {crmTickets.map((t) => (
                  <tr key={t.id}>
                    <td className="px-3 py-2.5 font-medium">{t.subject}</td>
                    <td className="px-3 py-2.5">
                      <ChannelBadge channel={t.channel} />
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {crmTicketStatusLabels[ticketStatus[t.id] ?? t.status]}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        className="text-xs text-teal-700 underline"
                        onClick={() => {
                          setTicketStatus((prev) => ({
                            ...prev,
                            [t.id]:
                              prev[t.id] === "resolved" ? "open" : "resolved",
                          }));
                          flash("وضعیت تیکت به‌روز شد (دمو)");
                        }}
                      >
                        حل‌شده ↔ باز
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "faq" && (
        <Panel title="سوالات متداول">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">سؤال</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {faqs.map((f) => (
                  <tr key={f.id}>
                    <td className="px-3 py-2.5 font-medium">{f.question}</td>
                    <td className="px-3 py-2.5 text-xs">
                      {f.published ? "منتشر" : "پیش‌نویس"}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        className="text-xs text-teal-700 underline"
                        onClick={() => {
                          setFaqs((prev) =>
                            prev.map((x) =>
                              x.id === f.id
                                ? { ...x, published: !x.published }
                                : x,
                            ),
                          );
                          flash("وضعیت FAQ تغییر کرد");
                        }}
                      >
                        انتشار / پیش‌نویس
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "contact" && (
        <Panel title="پیام‌های تماس">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">نام</th>
                  <th className="px-3 py-2 text-right font-medium">موضوع</th>
                  <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {contacts.map((c) => (
                  <tr key={c.id}>
                    <td className="px-3 py-2.5 font-medium">{c.name}</td>
                    <td className="px-3 py-2.5">{c.subject}</td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatJalaliShort(c.createdAt)}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        className="text-xs text-teal-700 underline"
                        onClick={() => {
                          setContacts((prev) =>
                            prev.map((x) =>
                              x.id === c.id
                                ? { ...x, status: "answered" }
                                : x,
                            ),
                          );
                          flash("پیام پاسخ داده شد (دمو)");
                        }}
                      >
                        پاسخ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}
