export type VsiSegmentKey =
  | "stars"
  | "performers"
  | "at_risk"
  | "trending"
  | "rising"
  | "niche"
  | "dormant"
  | "needs_attention";

export const VSI_SEGMENT_ORDER: VsiSegmentKey[] = [
  "stars",
  "performers",
  "at_risk",
  "trending",
  "rising",
  "niche",
  "dormant",
  "needs_attention",
];

export const VSI_SEGMENTS: Record<
  VsiSegmentKey,
  { label: string; color: string; rule: string; description: string }
> = {
  stars: {
    label: "ستاره",
    color: "#10b981",
    rule: "V≥۴ و S≥۴ و I≥۴",
    description: "بازدید، فروش و علاقمندی بالا — بهترین محصولات",
  },
  performers: {
    label: "پرفروش",
    color: "#063888",
    rule: "S≥۴ و V≥۳ و I≥۳",
    description: "فروش قوی با بازدید و تبدیل مناسب",
  },
  at_risk: {
    label: "در معرض افت",
    color: "#f97316",
    rule: "V≤۲ و S≥۳ و I≥۳",
    description: "فروش دارد ولی بازدید دوره کم — احتمال افت",
  },
  trending: {
    label: "پربازدید",
    color: "#06b6d4",
    rule: "V≥۴ و S≤۲ و I≤۲",
    description: "ترافیک بالا، فروش و تبدیل پایین",
  },
  rising: {
    label: "امیدبخش",
    color: "#0ea5e9",
    rule: "V≥۴ و S≤۳ و I≥۳",
    description: "بازدید و علاقمندی خوب — پتانسیل رشد فروش",
  },
  niche: {
    label: "مبدل بالا",
    color: "#8b5cf6",
    rule: "I≥۴ و S≥۲ و V≤۳",
    description: "تبدیل عالی با ترافیک محدود — بازار خاص",
  },
  dormant: {
    label: "غیرفعال",
    color: "#64748b",
    rule: "V≤۲ و S≤۲ و I≤۲",
    description: "بازدید، فروش و علاقمندی پایین در بازه",
  },
  needs_attention: {
    label: "نیازمند توجه",
    color: "#ef4444",
    rule: "سایر موارد",
    description: "ترکیب میانی — نیاز به بررسی قیمت، موجودی یا تبلیغ",
  },
};

export function segmentKey(v: number, s: number, i: number): VsiSegmentKey {
  if (v >= 4 && s >= 4 && i >= 4) return "stars";
  if (s >= 4 && v >= 3 && i >= 3) return "performers";
  if (v <= 2 && s >= 3 && i >= 3) return "at_risk";
  if (v >= 4 && s <= 2 && i <= 2) return "trending";
  if (v >= 4 && s <= 3 && i >= 3) return "rising";
  if (i >= 4 && s >= 2 && v <= 3) return "niche";
  if (v <= 2 && s <= 2 && i <= 2) return "dormant";
  return "needs_attention";
}

/** Quintile score 1–5 from a sorted ascending list of values */
export function quintileScore(value: number, sortedAsc: number[]): number {
  if (sortedAsc.length === 0) return 3;
  const unique = [...new Set(sortedAsc)];
  if (unique.length === 1) return value > 0 ? 4 : 1;
  let rank = unique.findIndex((v) => v >= value);
  if (rank < 0) rank = unique.length - 1;
  const pct = rank / Math.max(1, unique.length - 1);
  return Math.min(5, Math.max(1, Math.floor(pct * 5) + 1));
}

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function hashId(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

export type ProductMetricSeed = {
  productId: string;
  periodViews: number;
  lifetimeViews: number;
  periodQty: number;
  periodRevenue: number;
  onlineQty: number;
  instoreQty: number;
  wholesaleQty: number;
  searches: number;
  hasDiscount: boolean;
  reviewsPending: number;
  reviewsApproved: number;
  unansweredQuestions: number;
};

/** Deterministic per-product analytics seeds for the demo catalog */
export function buildProductMetricSeed(
  productId: string,
  sellPrice: number,
  index: number,
): ProductMetricSeed {
  const rand = mulberry32(hashId(productId) ^ 1405);
  const seasonBoost = 1 + (index % 5) * 0.08;
  const periodViews = Math.round((80 + rand() * 2200) * seasonBoost);
  const lifetimeViews = Math.round(periodViews * (3.5 + rand() * 4));
  const conversionBias = 0.01 + rand() * 0.08;
  const periodQty = Math.round(periodViews * conversionBias * (0.4 + rand()));
  const onlineShare = 0.25 + rand() * 0.45;
  const instoreShare = 0.25 + rand() * 0.4;
  const wholesaleShare = Math.max(0.05, 1 - onlineShare - instoreShare);
  const onlineQty = Math.round(periodQty * onlineShare);
  const instoreQty = Math.round(periodQty * instoreShare);
  const wholesaleQty = Math.round(periodQty * wholesaleShare);

  return {
    productId,
    periodViews,
    lifetimeViews,
    periodQty,
    periodRevenue: periodQty * sellPrice,
    onlineQty,
    instoreQty,
    wholesaleQty,
    searches: Math.round(periodViews * (0.08 + rand() * 0.25)),
    hasDiscount: rand() > 0.55,
    reviewsPending: Math.floor(rand() * 4),
    reviewsApproved: Math.floor(rand() * 18),
    unansweredQuestions: Math.floor(rand() * 5),
  };
}

export const SEARCH_TERMS = [
  "خودکار آبی",
  "دفتر سیمی",
  "کاغذ A4",
  "کوله مدرسه",
  "ماژیک وایت‌برد",
  "مداد رنگی",
  "جامدادی",
  "هایلایتر",
  "منگنه",
  "پوشه دکمه دار",
];
