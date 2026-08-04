import type {
  AnalyticsFilterState,
  AnalyticsKpi,
  NamedValue,
  SeriesPoint,
} from "@/lib/analytics/types";
import {
  analyticsPresetLabel,
  eachDayInRange,
  inAnalyticsRange,
} from "@/lib/analytics/filters";
import {
  channelAmount,
  customerRfmProfiles,
  RFM_SEGMENT_ORDER,
  RFM_SEGMENTS,
  rfmCode,
  type ChannelFootprint,
  type CustomerRfmProfile,
  type RfmSegmentId,
} from "@/lib/data/analytics/customers-rfm";
import { dailySalesSeries } from "@/lib/data/analytics/sales-series";
import { getLocationName } from "@/lib/data/locations";
import { matchLocation } from "@/lib/reports/filters";
import type { Channel, LocationId } from "@/lib/types";

export type CustomerRfmRow = {
  customerId: string;
  name: string;
  mobile: string;
  recencyDays: number;
  lastOrderAt: string;
  frequency: number;
  monetary: number;
  r: number;
  f: number;
  m: number;
  rfm: string;
  segment: RfmSegmentId;
  segmentLabel: string;
  segmentColor: string;
  onlineShare: number;
  instoreShare: number;
  wholesaleShare: number;
  lastLocationId: LocationId;
  lastLocationName: string;
  footprint: ChannelFootprint;
  footprintLabel: string;
  clubMember: boolean;
};

export type CustomersReportPayload = {
  meta: {
    id: "customers";
    title: string;
    kind: "B";
  };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  journey: AnalyticsKpi[];
  journeyFunnel: NamedValue[];
  instoreFunnel: NamedValue[];
  journeyTrend: SeriesPoint[];
  journeyCohort: NamedValue[];
  segments: Array<NamedValue & { id: RfmSegmentId; pct: number; rule: string }>;
  topCustomers: SeriesPoint[];
  channelMix: NamedValue[];
  footprintMix: NamedValue[];
  rows: CustomerRfmRow[];
  avgR: number;
  avgF: number;
  avgM: number;
};

const FOOTPRINT_LABELS: Record<ChannelFootprint, string> = {
  online_only: "فقط آنلاین",
  instore_only: "فقط حضوری",
  both: "هر دو کانال",
  wholesale: "عمده‌محور",
};

function scaleForPreset(preset: AnalyticsFilterState["datePreset"]): number {
  if (preset === "today") return 0.08;
  if (preset === "7d") return 0.28;
  if (preset === "30d") return 1;
  if (preset === "90d") return 1.35;
  if (preset === "365d") return 1.8;
  return 1.5; // ytd
}

function profileVisible(
  profile: CustomerRfmProfile,
  filter: AnalyticsFilterState,
): boolean {
  if (!matchLocation(profile.lastLocationId, filter.locationId)) {
    // Still allow if they have meaningful spend and location is store-specific —
    // for demo: keep customers whose last branch matches OR location is all
    if (filter.locationId !== "all") return false;
  }

  const amount = channelAmount(profile, filter.channel);
  if (filter.channel !== "all" && amount <= 0) return false;

  // Soft recency window: longer presets include more dormant customers
  const maxDays =
    filter.datePreset === "today"
      ? 14
      : filter.datePreset === "7d"
        ? 45
        : filter.datePreset === "30d"
          ? 120
          : 400;
  if (profile.recencyDays > maxDays && filter.datePreset === "today") {
    return profile.recencyDays <= 21;
  }
  if (filter.datePreset === "7d" && profile.recencyDays > maxDays) return false;

  return true;
}

function effectiveMonetary(
  profile: CustomerRfmProfile,
  channel: Channel | "all",
): number {
  return channelAmount(profile, channel);
}

function effectiveFrequency(
  profile: CustomerRfmProfile,
  channel: Channel | "all",
): number {
  if (channel === "all") return profile.frequency;
  const share =
    profile.monetary > 0
      ? channelAmount(profile, channel) / profile.monetary
      : 0;
  return Math.max(1, Math.round(profile.frequency * Math.max(share, 0.15)));
}

export function buildCustomersAnalyticsPayload(
  filter: AnalyticsFilterState,
): CustomersReportPayload {
  const visible = customerRfmProfiles.filter((p) =>
    profileVisible(p, filter),
  );

  const presetScale = scaleForPreset(filter.datePreset);

  const rows: CustomerRfmRow[] = visible
    .map((p) => {
      const monetary = effectiveMonetary(p, filter.channel);
      const total = p.monetary || 1;
      return {
        customerId: p.customerId,
        name: p.name,
        mobile: p.mobile,
        recencyDays: p.recencyDays,
        lastOrderAt: p.lastOrderAt,
        frequency: effectiveFrequency(p, filter.channel),
        monetary,
        r: p.r,
        f: p.f,
        m: p.m,
        rfm: rfmCode(p),
        segment: p.segment,
        segmentLabel: RFM_SEGMENTS[p.segment].label,
        segmentColor: RFM_SEGMENTS[p.segment].color,
        onlineShare: Math.round((p.onlineAmount / total) * 100),
        instoreShare: Math.round((p.instoreAmount / total) * 100),
        wholesaleShare: Math.round((p.wholesaleAmount / total) * 100),
        lastLocationId: p.lastLocationId,
        lastLocationName: getLocationName(p.lastLocationId),
        footprint: p.footprint,
        footprintLabel: FOOTPRINT_LABELS[p.footprint],
        clubMember: p.clubMember,
      };
    })
    .sort((a, b) => b.monetary - a.monetary);

  const customerCount = rows.length;
  const orderCount = rows.reduce((s, r) => s + r.frequency, 0);
  const totalValue = rows.reduce((s, r) => s + r.monetary, 0);
  const avgOrder =
    orderCount > 0 ? Math.round(totalValue / orderCount) : 0;
  const avgR =
    customerCount > 0
      ? Math.round((rows.reduce((s, r) => s + r.r, 0) / customerCount) * 10) / 10
      : 0;
  const avgF =
    customerCount > 0
      ? Math.round((rows.reduce((s, r) => s + r.f, 0) / customerCount) * 10) / 10
      : 0;
  const avgM =
    customerCount > 0
      ? Math.round((rows.reduce((s, r) => s + r.m, 0) / customerCount) * 10) / 10
      : 0;
  const repeatBuyers = rows.filter((r) => r.frequency >= 2).length;
  const firstBuyers = Math.max(0, customerCount - repeatBuyers);

  const segmentCounts = Object.fromEntries(
    RFM_SEGMENT_ORDER.map((id) => [id, 0]),
  ) as Record<RfmSegmentId, number>;
  for (const row of rows) {
    segmentCounts[row.segment] += 1;
  }

  const segments = RFM_SEGMENT_ORDER.map((id) => {
    const value = segmentCounts[id];
    const pct =
      customerCount > 0 ? Math.round((value / customerCount) * 1000) / 10 : 0;
    return {
      id,
      name: RFM_SEGMENTS[id].label,
      value,
      color: RFM_SEGMENTS[id].color,
      pct,
      rule: RFM_SEGMENTS[id].rule,
    };
  });

  const topCustomers: SeriesPoint[] = rows.slice(0, 10).map((r) => ({
    name: r.name.length > 16 ? `${r.name.slice(0, 14)}…` : r.name,
    value: r.monetary,
    online: Math.round(r.monetary * (r.onlineShare / 100)),
    instore: Math.round(r.monetary * (r.instoreShare / 100)),
  }));

  const onlineOnly = rows.filter((r) => r.footprint === "online_only").length;
  const instoreOnly = rows.filter((r) => r.footprint === "instore_only").length;
  const both = rows.filter((r) => r.footprint === "both").length;
  const wholesale = rows.filter((r) => r.footprint === "wholesale").length;

  const footprintMix: NamedValue[] = [
    { name: "فقط آنلاین", value: onlineOnly, color: "#0f766e" },
    { name: "فقط حضوری", value: instoreOnly, color: "#d97706" },
    { name: "هر دو کانال", value: both, color: "#7c3aed" },
    { name: "عمده‌محور", value: wholesale, color: "#2563eb" },
  ];

  const channelMix: NamedValue[] = [
    {
      name: "آنلاین",
      value: visible.reduce((s, p) => s + p.onlineAmount, 0),
      color: "#0f766e",
    },
    {
      name: "حضوری",
      value: visible.reduce((s, p) => s + p.instoreAmount, 0),
      color: "#d97706",
    },
    {
      name: "عمده",
      value: visible.reduce((s, p) => s + p.wholesaleAmount, 0),
      color: "#2563eb",
    },
  ];

  // Journey from sales-series daily stats, scaled by filter
  const days = eachDayInRange(filter.datePreset);
  const seriesInRange = dailySalesSeries.filter((row) =>
    inAnalyticsRange(`${row.date}T12:00:00`, filter.datePreset),
  );

  let channelFactor = 1;
  if (filter.channel === "online") channelFactor = 0.55;
  else if (filter.channel === "instore") channelFactor = 0.35;
  else if (filter.channel === "wholesale") channelFactor = 0.2;

  let locFactor = 1;
  if (filter.locationId === "LOC-ON") locFactor = 0.42;
  else if (filter.locationId !== "all") locFactor = 0.22;

  const sumReg = seriesInRange.reduce((s, r) => s + r.registrations, 0);
  const sumLogin = seriesInRange.reduce((s, r) => s + r.logins, 0);
  const sumFirst = seriesInRange.reduce((s, r) => s + r.firstBuyers, 0);
  const sumRepeat = seriesInRange.reduce((s, r) => s + r.repeatBuyers, 0);

  const registrations = Math.round(sumReg * channelFactor * locFactor);
  const logins = Math.round(sumLogin * channelFactor * locFactor);
  const profileComplete = Math.round(registrations * 0.72);
  const firstPurchase = Math.max(
    firstBuyers,
    Math.round(sumFirst * channelFactor * locFactor),
  );
  const repeatPurchase = Math.max(
    repeatBuyers,
    Math.round(sumRepeat * channelFactor * locFactor),
  );

  const journeyFunnel: NamedValue[] =
    filter.channel === "instore"
      ? []
      : [
          { name: "ثبت‌نام", value: Math.max(registrations, 40), color: "#64748b" },
          {
            name: "تکمیل پروفایل",
            value: Math.max(profileComplete, 28),
            color: "#0ea5e9",
          },
          {
            name: "اولین خرید",
            value: Math.max(firstPurchase, 18),
            color: "#0f766e",
          },
          {
            name: "خرید تکراری",
            value: Math.max(repeatPurchase, 10),
            color: "#7c3aed",
          },
        ];

  const branchVisits = Math.round(
    (filter.channel === "online" ? 40 : 280) * locFactor * presetScale,
  );
  const posBuyers = Math.max(
    instoreOnly + both,
    Math.round(branchVisits * 0.38),
  );
  const posRepeat = Math.round(posBuyers * 0.42);

  const instoreFunnel: NamedValue[] =
    filter.channel === "online"
      ? []
      : [
          { name: "بازدید شعبه", value: Math.max(branchVisits, 20), color: "#94a3b8" },
          { name: "خرید صندوق", value: Math.max(posBuyers, 12), color: "#d97706" },
          { name: "تکرار شعبه", value: Math.max(posRepeat, 6), color: "#b45309" },
        ];

  const journeyTrend: SeriesPoint[] = days.slice(-14).map((date) => {
    const row = seriesInRange.find((r) => r.date === date);
    const label = row?.label ?? date.slice(5);
    const baseReg = row?.registrations ?? 8;
    const baseLogin = row?.logins ?? 20;
    const baseFirst = row?.firstBuyers ?? 3;
    return {
      label,
      registrations: Math.round(baseReg * channelFactor * locFactor),
      logins: Math.round(baseLogin * channelFactor * locFactor),
      firstBuyers: Math.round(baseFirst * channelFactor * locFactor),
    };
  });

  const journeyCohort: NamedValue[] = [
    {
      name: "ثبت‌نام بدون خرید",
      value: Math.max(0, registrations - firstPurchase),
      color: "#94a3b8",
    },
    {
      name: "خریدار اول",
      value: firstPurchase,
      color: "#0f766e",
    },
    {
      name: "خریدار تکراری",
      value: repeatPurchase,
      color: "#7c3aed",
    },
  ];

  const kpis: AnalyticsKpi[] = [
    {
      id: "customers",
      title: "مشتریان خریدار",
      value: customerCount,
      format: "number",
      hint: `بازه ${analyticsPresetLabel(filter.datePreset)}`,
      accent: "teal",
    },
    {
      id: "orders",
      title: "تعداد خرید (تکرار)",
      value: orderCount,
      format: "number",
      hint: "جمع فاکتورهای مشتریان فیلترشده",
      accent: "blue",
    },
    {
      id: "value",
      title: "ارزش خرید",
      value: totalValue,
      format: "money",
      hint: "مجموع مبلغ در کانال انتخابی",
      accent: "violet",
    },
    {
      id: "aov",
      title: "میانگین فاکتور",
      value: avgOrder,
      format: "money",
      hint: "ارزش ÷ تعداد خرید",
      accent: "amber",
    },
    {
      id: "avg-r",
      title: "میانگین R",
      value: avgR,
      format: "number",
      hint: "تازگی (۱–۵)",
      accent: "slate",
    },
    {
      id: "avg-fm",
      title: "میانگین F / M",
      value: avgF,
      format: "number",
      hint: `F=${avgF} · M=${avgM}`,
      accent: "rose",
    },
  ];

  const journey: AnalyticsKpi[] = [
    {
      id: "reg",
      title: "ثبت‌نام دوره",
      value: registrations,
      format: "number",
      accent: "blue",
    },
    {
      id: "login",
      title: "ورود کاربران",
      value: logins,
      format: "number",
      accent: "slate",
    },
    {
      id: "first",
      title: "خریدار اول",
      value: firstPurchase,
      format: "number",
      accent: "teal",
    },
    {
      id: "repeat",
      title: "خریدار تکراری",
      value: repeatPurchase,
      format: "number",
      accent: "violet",
    },
  ];

  return {
    meta: {
      id: "customers",
      title: "مشتریان",
      kind: "B",
    },
    filterApplied: filter,
    empty: rows.length === 0,
    kpis,
    journey,
    journeyFunnel,
    instoreFunnel,
    journeyTrend,
    journeyCohort,
    segments,
    topCustomers,
    channelMix,
    footprintMix,
    rows,
    avgR,
    avgF,
    avgM,
  };
}
