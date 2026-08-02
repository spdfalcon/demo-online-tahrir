"use client";

import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import { invoiceSchemes } from "@/lib/data/settings";
import type { Channel } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";

export function InvoiceSchemesPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="تنظیمات فاکتور"
        description="پیشوند شماره فاکتور آنلاین، حضوری و عمده + پاورقی چاپ"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="طرح‌های فعال"
          value={formatNumber(
            invoiceSchemes.filter((s) => s.status === "active").length,
          )}
          icon={FileText}
          accent="teal"
        />
        <StatCard
          title="شماره بعدی آنلاین"
          value={formatNumber(
            invoiceSchemes.find((s) => s.id === "inv-on")?.nextNumber ?? 0,
          )}
          icon={FileText}
          accent="blue"
        />
        <StatCard
          title="شماره بعدی صندوق"
          value={formatNumber(
            invoiceSchemes.find((s) => s.id === "inv-pos")?.nextNumber ?? 0,
          )}
          icon={FileText}
          accent="amber"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {invoiceSchemes.map((scheme) => (
          <Panel
            key={scheme.id}
            title={scheme.name}
            action={
              <Badge variant={scheme.status === "active" ? "success" : "muted"}>
                {scheme.status === "active" ? "فعال" : "غیرفعال"}
              </Badge>
            }
          >
            <dl className="space-y-2 text-sm">
              <Row
                label="کانال"
                value={
                  scheme.channel === "all"
                    ? "همه"
                    : channelLabels[scheme.channel as Channel]
                }
              />
              <Row label="پیشوند" value={scheme.prefix} />
              <Row
                label="شماره بعدی"
                value={formatNumber(scheme.nextNumber)}
              />
              <Row
                label="لوگوی چاپ"
                value={scheme.showLogo ? "فعال" : "خاموش"}
              />
            </dl>
            <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-3">
              <p className="text-xs text-slate-500">پیش‌نمایش پاورقی</p>
              <p className="mt-1 text-sm text-slate-700">{scheme.footer}</p>
              <p className="mt-3 font-mono text-xs text-teal-700">
                {scheme.prefix}
                {scheme.nextNumber}
              </p>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-800">{value}</dd>
    </div>
  );
}
