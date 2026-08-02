"use client";

import { useMemo, useState } from "react";
import { Megaphone, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import {
  crmCampaignStatusLabels,
  crmCampaigns,
} from "@/lib/data/crm";
import type { Channel, CrmCampaignStatus } from "@/lib/types";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
  formatPercent,
} from "@/lib/utils/format";

const statusVariant: Record<
  CrmCampaignStatus,
  "muted" | "success" | "info"
> = {
  draft: "muted",
  running: "success",
  ended: "info",
};

export function CrmCampaignsPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<CrmCampaignStatus | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return crmCampaigns.filter((campaign) => {
      if (status !== "all" && campaign.status !== status) return false;
      if (!q) return true;
      return (
        campaign.name.toLowerCase().includes(q) ||
        campaign.description.toLowerCase().includes(q)
      );
    });
  }, [query, status]);

  const running = crmCampaigns.filter((c) => c.status === "running");
  const conversions = running.reduce((s, c) => s + c.conversionCount, 0);
  const budget = running.reduce((s, c) => s + c.budget, 0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="کمپین‌ها"
        description="کمپین‌های فصلی تحریر مثل بازگشت به مدرسه"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="کمپین فعال"
          value={formatNumber(running.length)}
          icon={Megaphone}
          accent="teal"
        />
        <StatCard
          title="تبدیل فعال"
          value={formatNumber(conversions)}
          icon={Megaphone}
          accent="blue"
        />
        <StatCard
          title="بودجه فعال"
          value={formatMoney(budget)}
          icon={Megaphone}
          accent="amber"
        />
      </div>

      <Panel title="فهرست کمپین‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو نام کمپین..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as CrmCampaignStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(
              Object.keys(crmCampaignStatusLabels) as CrmCampaignStatus[]
            ).map((key) => (
              <option key={key} value={key}>
                {crmCampaignStatusLabels[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          {filtered.map((campaign) => {
            const rate =
              campaign.sentCount > 0
                ? (campaign.conversionCount / campaign.sentCount) * 100
                : 0;
            return (
              <div
                key={campaign.id}
                className="rounded-xl border border-slate-100 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {campaign.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {campaign.description}
                    </p>
                  </div>
                  <Badge variant={statusVariant[campaign.status]}>
                    {crmCampaignStatusLabels[campaign.status]}
                  </Badge>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                  <Row
                    label="کانال"
                    value={
                      campaign.channel === "all"
                        ? "همه کانال‌ها"
                        : channelLabels[campaign.channel as Channel]
                    }
                  />
                  <Row
                    label="بازه"
                    value={`${formatJalaliShort(campaign.startsAt)} تا ${formatJalaliShort(campaign.endsAt)}`}
                  />
                  <Row
                    label="مخاطب"
                    value={formatNumber(campaign.audience)}
                  />
                  <Row
                    label="ارسال‌شده"
                    value={formatNumber(campaign.sentCount)}
                  />
                  <Row
                    label="تبدیل"
                    value={`${formatNumber(campaign.conversionCount)} (${formatPercent(rate)})`}
                  />
                  <Row
                    label="بودجه"
                    value={formatMoney(campaign.budget, false)}
                  />
                </dl>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-600"
                    style={{
                      width: `${Math.min(
                        100,
                        campaign.audience
                          ? (campaign.sentCount / campaign.audience) * 100
                          : 0,
                      )}%`,
                    }}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  پیشرفت ارسال{" "}
                  {formatPercent(
                    campaign.audience
                      ? (campaign.sentCount / campaign.audience) * 100
                      : 0,
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-slate-800">{value}</dd>
    </div>
  );
}
