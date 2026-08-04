"use client";

import type { LucideIcon } from "lucide-react";
import {
  Award,
  Construction,
  Users,
  Wallet,
} from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { OnlineOnlyBadge } from "@/components/analytics/online-only-badge";
import { SectionPanel } from "@/components/analytics/section-panel";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import type {
  AnalyticsFilterState,
  AnalyticsKpi,
  AnalyticsReportPayloadBase,
} from "@/lib/analytics/types";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import type { Channel } from "@/lib/types";
import { formatMoney, formatNumber } from "@/lib/utils/format";

const ACCENT_ICONS: Record<string, LucideIcon> = {
  customers: Users,
  club: Award,
  wallet: Wallet,
};

function formatKpi(kpi: AnalyticsKpi) {
  if (kpi.format === "money") return formatMoney(kpi.value);
  if (kpi.format === "percent") return `${formatNumber(kpi.value)}٪`;
  return formatNumber(kpi.value);
}

export function AnalyticsWaveSkeletonPage({
  title,
  description,
  opsHref,
  opsLabel,
  buildPayload,
  lockChannel,
  filterTitle,
  placeholderNote = "اسکلت فاز ۰ — جزئیات کامل در فاز بعدی رودمپ تحلیلی باقی‌مانده پیاده می‌شود.",
}: {
  title: string;
  description: string;
  opsHref?: string;
  opsLabel?: string;
  buildPayload: (filter: AnalyticsFilterState) => AnalyticsReportPayloadBase;
  lockChannel?: Channel;
  filterTitle?: string;
  placeholderNote?: string;
}) {
  const { filter, onFilterChange, lockChannel: locked } =
    useSyncedAnalyticsFilter(lockChannel ? { lockChannel } : undefined);
  const data = buildPayload(filter);
  const Icon = ACCENT_ICONS[data.meta.id] ?? Construction;

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            {data.meta.onlineOnly || lockChannel ? <OnlineOnlyBadge /> : null}
            {opsHref && opsLabel ? (
              <HeaderButton href={opsHref} variant="secondary">
                {opsLabel}
              </HeaderButton>
            ) : null}
          </>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={onFilterChange}
        title={filterTitle ?? `فیلتر ${data.meta.title}`}
        lockChannel={locked ?? lockChannel}
        showDateBasis={data.meta.kind !== "A"}
      />

      <SectionPanel
        title={`شاخص‌های ${data.meta.title}`}
        description="نمونه KPI واکنش‌پذیر به فیلتر سراسری (فاز ۰)"
        icon={Icon}
      >
        {data.empty ? (
          <EmptyState
            title="نتیجه‌ای نیست"
            description="با فیلتر فعلی داده‌ای یافت نشد — بازه یا کانال را عوض کنید."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.kpis.map((kpi) => (
              <AnalyticsKpiCard
                key={kpi.id}
                title={kpi.title}
                value={formatKpi(kpi)}
                hint={kpi.hint}
                accent={kpi.accent ?? "teal"}
                icon={Icon}
              />
            ))}
          </div>
        )}
      </SectionPanel>

      <SectionPanel
        title="ادامه گزارش"
        description={placeholderNote}
        icon={Construction}
      >
        <p className="text-sm leading-6 text-slate-600">
          قرارداد تایپ <code className="rounded bg-slate-100 px-1 text-xs">build_*_payload</code>{" "}
          آماده‌است. چارت‌ها، جداول و سگمنت‌ها در فازهای بعدی اضافه می‌شوند.
        </p>
      </SectionPanel>
    </div>
  );
}
