import { customers } from "@/lib/data/customers";
import type { Channel, LocationId } from "@/lib/types";

/** Same 8 segments as Shoniz Plus (`dashboard/constants.py`). */
export const RFM_SEGMENT_ORDER = [
  "champions",
  "loyal",
  "at_risk",
  "new_customers",
  "potential_loyalists",
  "promising",
  "hibernating",
  "needs_attention",
] as const;

export type RfmSegmentId = (typeof RFM_SEGMENT_ORDER)[number];

export const RFM_SEGMENTS: Record<
  RfmSegmentId,
  { label: string; color: string; rule: string; description: string }
> = {
  champions: {
    label: "قهرمان",
    color: "#10b981",
    rule: "R≥۴ و F≥۴ و M≥۴",
    description: "اخیراً خریده، مکرر و پرارزش — بهترین مشتریان",
  },
  loyal: {
    label: "وفادار",
    color: "#063888",
    rule: "F≥۴ و R≥۳ و M≥۳",
    description: "خرید مکرر و پایدار",
  },
  at_risk: {
    label: "در معرض ریزش",
    color: "#f97316",
    rule: "R≤۲ و F≥۳ و M≥۳",
    description: "قبلاً مشتری خوب بوده؛ مدتی خرید نکرده",
  },
  new_customers: {
    label: "مشتری جدید",
    color: "#06b6d4",
    rule: "R≥۴ و F≤۲ و M≤۲",
    description: "تازه وارد؛ تکرار و ارزش هنوز کم",
  },
  potential_loyalists: {
    label: "وفادار بالقوه",
    color: "#0ea5e9",
    rule: "R≥۴ و F≤۳ و M≥۳",
    description: "اخیراً خریده و ارزش خوب؛ پتانسیل وفاداری",
  },
  promising: {
    label: "امیدبخش",
    color: "#8b5cf6",
    rule: "R≥۳ و F≥۲ و M≥۲",
    description: "در مسیر رشد",
  },
  hibernating: {
    label: "غیرفعال",
    color: "#64748b",
    rule: "R≤۲ و F≤۲ و M≤۲",
    description: "مدت‌ها بدون خرید، تکرار و ارزش پایین",
  },
  needs_attention: {
    label: "نیازمند توجه",
    color: "#ef4444",
    rule: "سایر موارد",
    description: "ترکیب میانی؛ نیاز به پیگیری فروش",
  },
};

export type ChannelFootprint = "online_only" | "instore_only" | "both" | "wholesale";

export type CustomerRfmProfile = {
  customerId: string;
  name: string;
  mobile: string;
  /** Days since last purchase (recency raw). */
  recencyDays: number;
  lastOrderAt: string;
  frequency: number;
  monetary: number;
  r: number;
  f: number;
  m: number;
  segment: RfmSegmentId;
  onlineAmount: number;
  instoreAmount: number;
  wholesaleAmount: number;
  lastLocationId: LocationId;
  footprint: ChannelFootprint;
  /** Club member flag for deep-link hint */
  clubMember: boolean;
};

function scoreR(days: number): number {
  if (days <= 7) return 5;
  if (days <= 21) return 4;
  if (days <= 45) return 3;
  if (days <= 90) return 2;
  return 1;
}

function scoreF(freq: number): number {
  if (freq >= 12) return 5;
  if (freq >= 8) return 4;
  if (freq >= 5) return 3;
  if (freq >= 3) return 2;
  return 1;
}

function scoreM(amount: number): number {
  if (amount >= 50_000_000) return 5;
  if (amount >= 20_000_000) return 4;
  if (amount >= 8_000_000) return 3;
  if (amount >= 2_000_000) return 2;
  return 1;
}

function assignSegment(r: number, f: number, m: number): RfmSegmentId {
  if (r >= 4 && f >= 4 && m >= 4) return "champions";
  if (f >= 4 && r >= 3 && m >= 3) return "loyal";
  if (r <= 2 && f >= 3 && m >= 3) return "at_risk";
  if (r >= 4 && f <= 2 && m <= 2) return "new_customers";
  if (r >= 4 && f <= 3 && m >= 3) return "potential_loyalists";
  if (r >= 3 && f >= 2 && m >= 2) return "promising";
  if (r <= 2 && f <= 2 && m <= 2) return "hibernating";
  return "needs_attention";
}

/** Per-customer overrides so channel mix reacts strongly to filters. */
const MIX: Record<
  string,
  {
    recencyDays: number;
    lastOrderAt: string;
    onlinePct: number;
    instorePct: number;
    lastLocationId: LocationId;
    clubMember?: boolean;
  }
> = {
  c1: { recencyDays: 2, lastOrderAt: "2026-08-02", onlinePct: 0.85, instorePct: 0.15, lastLocationId: "LOC-ON", clubMember: true },
  c2: { recencyDays: 5, lastOrderAt: "2026-07-28", onlinePct: 0.2, instorePct: 0.1, lastLocationId: "LOC-VN", clubMember: false },
  c3: { recencyDays: 3, lastOrderAt: "2026-08-01", onlinePct: 0.05, instorePct: 0.95, lastLocationId: "LOC-EK", clubMember: true },
  c4: { recencyDays: 12, lastOrderAt: "2026-07-21", onlinePct: 0.15, instorePct: 0.25, lastLocationId: "LOC-VN" },
  c5: { recencyDays: 4, lastOrderAt: "2026-07-29", onlinePct: 0.7, instorePct: 0.3, lastLocationId: "LOC-ON", clubMember: true },
  c6: { recencyDays: 18, lastOrderAt: "2026-07-15", onlinePct: 0.1, instorePct: 0.15, lastLocationId: "LOC-SH" },
  c7: { recencyDays: 1, lastOrderAt: "2026-08-02", onlinePct: 0, instorePct: 1, lastLocationId: "LOC-SH", clubMember: true },
  c8: { recencyDays: 25, lastOrderAt: "2026-07-08", onlinePct: 0.9, instorePct: 0.05, lastLocationId: "LOC-ON" },
  c9: { recencyDays: 40, lastOrderAt: "2026-06-23", onlinePct: 0.2, instorePct: 0.2, lastLocationId: "LOC-VN" },
  c10: { recencyDays: 8, lastOrderAt: "2026-07-25", onlinePct: 0.8, instorePct: 0.2, lastLocationId: "LOC-ON", clubMember: true },
  c11: { recencyDays: 15, lastOrderAt: "2026-07-18", onlinePct: 0.75, instorePct: 0.1, lastLocationId: "LOC-ON" },
  c12: { recencyDays: 6, lastOrderAt: "2026-07-27", onlinePct: 0.1, instorePct: 0.9, lastLocationId: "LOC-EK", clubMember: true },
  c13: { recencyDays: 55, lastOrderAt: "2026-06-08", onlinePct: 0.3, instorePct: 0.2, lastLocationId: "LOC-EK" },
  c14: { recencyDays: 3, lastOrderAt: "2026-07-30", onlinePct: 0.95, instorePct: 0.05, lastLocationId: "LOC-ON", clubMember: true },
  c15: { recencyDays: 70, lastOrderAt: "2026-05-24", onlinePct: 0.05, instorePct: 0.1, lastLocationId: "LOC-WH" },
  c16: { recencyDays: 9, lastOrderAt: "2026-07-24", onlinePct: 0.65, instorePct: 0.35, lastLocationId: "LOC-ON", clubMember: true },
  c17: { recencyDays: 35, lastOrderAt: "2026-06-28", onlinePct: 0.1, instorePct: 0.85, lastLocationId: "LOC-SH" },
  c18: { recencyDays: 120, lastOrderAt: "2026-04-04", onlinePct: 0, instorePct: 1, lastLocationId: "LOC-SH" },
  c19: { recencyDays: 22, lastOrderAt: "2026-07-11", onlinePct: 0.9, instorePct: 0.05, lastLocationId: "LOC-ON" },
  c20: { recencyDays: 7, lastOrderAt: "2026-07-26", onlinePct: 0.15, instorePct: 0.85, lastLocationId: "LOC-VN", clubMember: true },
  c21: { recencyDays: 28, lastOrderAt: "2026-07-05", onlinePct: 0.2, instorePct: 0.15, lastLocationId: "LOC-EK" },
  c22: { recencyDays: 11, lastOrderAt: "2026-07-22", onlinePct: 0.88, instorePct: 0.12, lastLocationId: "LOC-ON", clubMember: true },
  c23: { recencyDays: 14, lastOrderAt: "2026-07-19", onlinePct: 0.05, instorePct: 0.9, lastLocationId: "LOC-VN", clubMember: true },
  c24: { recencyDays: 5, lastOrderAt: "2026-07-28", onlinePct: 0.72, instorePct: 0.28, lastLocationId: "LOC-ON", clubMember: true },
  c25: { recencyDays: 2, lastOrderAt: "2026-08-01", onlinePct: 1, instorePct: 0, lastLocationId: "LOC-ON", clubMember: true },
  c26: { recencyDays: 45, lastOrderAt: "2026-06-18", onlinePct: 0.25, instorePct: 0.15, lastLocationId: "LOC-VN" },
};

function footprintOf(
  online: number,
  instore: number,
  wholesale: number,
): ChannelFootprint {
  const total = online + instore + wholesale || 1;
  if (wholesale / total >= 0.55) return "wholesale";
  if (online > 0 && instore > 0) return "both";
  if (instore / total >= 0.85) return "instore_only";
  return "online_only";
}

function buildProfile(
  customer: (typeof customers)[number],
): CustomerRfmProfile {
  const mix = MIX[customer.id] ?? {
    recencyDays: 30,
    lastOrderAt: "2026-07-03",
    onlinePct: customer.preferredChannel === "online" ? 0.8 : 0.2,
    instorePct: customer.preferredChannel === "instore" ? 0.8 : 0.2,
    lastLocationId: customer.nearestLocationId,
  };

  const onlinePct = mix.onlinePct;
  const instorePct = mix.instorePct;
  const wholesalePct = Math.max(0, 1 - onlinePct - instorePct);

  const onlineAmount = Math.round(customer.totalPurchase * onlinePct);
  const instoreAmount = Math.round(customer.totalPurchase * instorePct);
  const wholesaleAmount = Math.round(customer.totalPurchase * wholesalePct);

  const r = scoreR(mix.recencyDays);
  const f = scoreF(customer.orderCount);
  const m = scoreM(customer.totalPurchase);

  return {
    customerId: customer.id,
    name: customer.name,
    mobile: customer.mobile,
    recencyDays: mix.recencyDays,
    lastOrderAt: mix.lastOrderAt,
    frequency: customer.orderCount,
    monetary: customer.totalPurchase,
    r,
    f,
    m,
    segment: assignSegment(r, f, m),
    onlineAmount,
    instoreAmount,
    wholesaleAmount,
    lastLocationId: mix.lastLocationId,
    footprint: footprintOf(onlineAmount, instoreAmount, wholesaleAmount),
    clubMember: Boolean(mix.clubMember),
  };
}

/** Static RFM profiles for all demo customers (multi-channel). */
export const customerRfmProfiles: CustomerRfmProfile[] =
  customers.map(buildProfile);

export function rfmCode(profile: Pick<CustomerRfmProfile, "r" | "f" | "m">) {
  return `${profile.r}${profile.f}${profile.m}`;
}

export function channelAmount(
  profile: CustomerRfmProfile,
  channel: Channel | "all",
): number {
  if (channel === "all") return profile.monetary;
  if (channel === "online") return profile.onlineAmount;
  if (channel === "instore") return profile.instoreAmount;
  return profile.wholesaleAmount;
}
