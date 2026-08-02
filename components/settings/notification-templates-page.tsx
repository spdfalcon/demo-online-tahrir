"use client";

import { useMemo, useState } from "react";
import { Bell, Mail, MessageSquareText, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { notificationTemplates } from "@/lib/data/settings";
import type { NotificationTemplate } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";

const channelLabels = {
  sms: "پیامک",
  email: "ایمیل",
  both: "پیامک و ایمیل",
} as const;

const sampleValues: Record<string, string> = {
  "{{customer_name}}": "سارا محمدی",
  "{{order_id}}": "ON-1405-18421",
  "{{amount}}": "۱٬۲۸۰٬۰۰۰ تومان",
  "{{tracking_code}}": "TRK938221",
  "{{location_name}}": "شعبه ونک",
  "{{product_name}}": "خودکار آبی پارسیکار ۰.۷",
  "{{stock}}": "۱۸",
  "{{min_stock}}": "۵۰",
  "{{balance}}": "۱۲٬۴۰۰٬۰۰۰",
  "{{discount_code}}": "WELCOME10",
};

function previewText(body: string) {
  return Object.entries(sampleValues).reduce(
    (text, [key, value]) => text.replaceAll(key, value),
    body,
  );
}

export function NotificationTemplatesPage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<NotificationTemplate | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notificationTemplates;
    return notificationTemplates.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.trigger.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="الگوهای اعلان"
        description="قالب‌های SMS/Email برای سفارش آنلاین، موجودی کم و یادآوری‌ها"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="الگوها"
          value={formatNumber(notificationTemplates.length)}
          icon={Bell}
          accent="teal"
        />
        <StatCard
          title="پیامک"
          value={formatNumber(
            notificationTemplates.filter(
              (item) => item.channel === "sms" || item.channel === "both",
            ).length,
          )}
          icon={MessageSquareText}
          accent="blue"
        />
        <StatCard
          title="ایمیل"
          value={formatNumber(
            notificationTemplates.filter(
              (item) => item.channel === "email" || item.channel === "both",
            ).length,
          )}
          icon={Mail}
          accent="amber"
        />
      </div>

      <Panel title="فهرست الگوها" bodyClassName="space-y-4">
        <label className="relative block max-w-md">
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو نام یا تریگر..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
          />
        </label>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">نام</th>
                <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                <th className="px-3 py-2.5 text-right font-medium">تریگر</th>
                <th className="px-3 py-2.5 text-right font-medium">متغیرها</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {item.name}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {channelLabels[item.channel]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{item.trigger}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {item.variables.slice(0, 3).map((variable) => (
                        <span
                          key={variable}
                          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600"
                        >
                          {variable}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={item.status === "active" ? "success" : "muted"}
                    >
                      {item.status === "active" ? "فعال" : "غیرفعال"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      className="text-xs font-medium text-teal-700 hover:underline"
                    >
                      پیش‌نمایش
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="پیش‌نمایش الگو"
        className="max-w-lg"
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <Info label="نام" value={selected.name} />
              <Info
                label="کانال"
                value={channelLabels[selected.channel]}
              />
              <Info label="تریگر" value={selected.trigger} />
              <Info
                label="وضعیت"
                value={selected.status === "active" ? "فعال" : "غیرفعال"}
              />
            </div>
            {selected.subject && (
              <div className="rounded-lg border border-slate-100 px-3 py-2">
                <p className="text-xs text-slate-500">موضوع</p>
                <p className="mt-1 font-medium text-slate-800">
                  {previewText(selected.subject)}
                </p>
              </div>
            )}
            <div className="rounded-lg bg-slate-50 px-3 py-3 leading-7 text-slate-700">
              {previewText(selected.body)}
            </div>
            <div className="flex flex-wrap gap-1">
              {selected.variables.map((variable) => (
                <span
                  key={variable}
                  className="rounded bg-teal-50 px-2 py-0.5 font-mono text-[10px] text-teal-700"
                >
                  {variable}
                </span>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-100 px-3 py-2">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 font-medium text-slate-800">{value}</p>
    </div>
  );
}
