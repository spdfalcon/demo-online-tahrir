import type {
  AnalyticsFilterState,
  AnalyticsKpi,
  NamedValue,
  SeriesPoint,
} from "@/lib/analytics/types";
import {
  analyticsPresetLabel,
  inAnalyticsRange,
} from "@/lib/analytics/filters";
import {
  couponDailySeries,
  siteCoupons,
  type SiteCoupon,
} from "@/lib/data/analytics/payments-coupons";
import { discounts } from "@/lib/data/sale-extras";
import type { Discount } from "@/lib/types";

export type CouponsReportPayload = {
  meta: { id: "coupons"; title: string; kind: "B" };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  dailyTrend: SeriesPoint[];
  typeMix: NamedValue[];
  topCoupons: SeriesPoint[];
  channelUsage: NamedValue[];
  siteCoupons: SiteCoupon[];
  branchDiscounts: Discount[];
};

export function buildCouponsAnalyticsPayload(
  filter: AnalyticsFilterState,
): CouponsReportPayload {
  const coupons = siteCoupons.filter((c) => {
    if (filter.channel !== "all" && c.channel !== "all" && c.channel !== filter.channel) {
      return false;
    }
    return true;
  });

  const branchDiscounts = discounts.filter((d) => {
    if (
      d.channel !== "all" &&
      filter.channel !== "all" &&
      d.channel !== filter.channel
    ) {
      return false;
    }
    if (
      d.locationId !== "all" &&
      filter.locationId !== "all" &&
      d.locationId !== filter.locationId
    ) {
      return false;
    }
    return true;
  });

  const series = couponDailySeries.filter((r) =>
    inAnalyticsRange(`${r.date}T12:00:00`, filter.datePreset),
  );

  let scale = 1;
  if (filter.channel === "instore") scale = 0.25;
  else if (filter.channel === "wholesale") scale = 0.35;
  if (filter.locationId !== "all" && filter.locationId !== "LOC-ON") scale *= 0.4;

  const totalUsed = Math.round(
    series.reduce((s, r) => s + r.used, 0) * scale,
  );
  const discountAmount = Math.round(
    series.reduce((s, r) => s + r.discountAmount, 0) * scale,
  );
  const activeCount = coupons.filter((c) => c.active).length;
  const created = series.reduce((s, r) => s + r.created, 0);

  const kpis: AnalyticsKpi[] = [
    {
      id: "active",
      title: "کوپن فعال",
      value: activeCount,
      format: "number",
      hint: `از ${coupons.length} کد`,
      accent: "violet",
    },
    {
      id: "used",
      title: "استفاده در بازه",
      value: totalUsed,
      format: "number",
      hint: analyticsPresetLabel(filter.datePreset),
      accent: "teal",
    },
    {
      id: "discount",
      title: "مبلغ تخفیف",
      value: discountAmount,
      format: "money",
      accent: "amber",
    },
    {
      id: "created",
      title: "ایجاد در بازه",
      value: created,
      format: "number",
      accent: "blue",
    },
    {
      id: "branch",
      title: "تخفیف شعبه‌ای",
      value: branchDiscounts.length,
      format: "number",
      hint: "از ماژول تخفیفات ERP",
      accent: "slate",
    },
  ];

  const dailyTrend: SeriesPoint[] = series.slice(-14).map((r) => ({
    label: new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(`${r.date}T12:00:00`)),
    created: r.created,
    used: Math.round(r.used * scale),
  }));

  const typeMix: NamedValue[] = [
    {
      name: "درصدی",
      value: coupons.filter((c) => c.type === "percent").length,
      color: "#0f766e",
    },
    {
      name: "مبلغی",
      value: coupons.filter((c) => c.type === "amount").length,
      color: "#d97706",
    },
  ];

  const topCoupons: SeriesPoint[] = [...coupons]
    .sort((a, b) => b.usedCount - a.usedCount)
    .slice(0, 6)
    .map((c) => ({
      name: c.code,
      value: Math.round(c.usedCount * scale),
    }));

  const channelUsage: NamedValue[] = [
    {
      name: "آنلاین",
      value: Math.round(totalUsed * (filter.channel === "instore" ? 0.15 : 0.7)),
      color: "#0f766e",
    },
    {
      name: "حضوری",
      value: Math.round(totalUsed * (filter.channel === "online" ? 0.1 : 0.2)),
      color: "#d97706",
    },
    {
      name: "عمده",
      value: Math.round(totalUsed * (filter.channel === "online" ? 0.05 : 0.1)),
      color: "#2563eb",
    },
  ];

  return {
    meta: { id: "coupons", title: "کوپن‌ها", kind: "B" },
    filterApplied: filter,
    empty: coupons.length === 0 && branchDiscounts.length === 0,
    kpis,
    dailyTrend,
    typeMix,
    topCoupons,
    channelUsage,
    siteCoupons: coupons,
    branchDiscounts,
  };
}
