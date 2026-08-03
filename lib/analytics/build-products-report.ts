import type { AnalyticsFilterState, NamedValue, SeriesPoint } from "@/lib/analytics/types";
import { eachDayInRange } from "@/lib/analytics/filters";
import {
  buildProductMetricSeed,
  quintileScore,
  SEARCH_TERMS,
  segmentKey,
  VSI_SEGMENT_ORDER,
  VSI_SEGMENTS,
  type ProductMetricSeed,
  type VsiSegmentKey,
} from "@/lib/data/analytics/product-vsi";
import { brandMap, categories, categoryMap } from "@/lib/data/catalog";
import { getLocationName } from "@/lib/data/locations";
import {
  getProductTotalStock,
  products,
} from "@/lib/data/products";
import type { LocationId, Product } from "@/lib/types";

export type ProductAnalyticsRow = {
  id: string;
  sku: string;
  name: string;
  category: string;
  categoryId: string;
  brand: string;
  status: string;
  sellPrice: number;
  stockTotal: number;
  stockByLocation: Record<LocationId, number>;
  lowStockLocations: LocationId[];
  periodViews: number;
  lifetimeViews: number;
  periodQty: number;
  periodRevenue: number;
  searches: number;
  conversionPct: number;
  onlineQty: number;
  instoreQty: number;
  wholesaleQty: number;
  onlineSharePct: number;
  instoreSharePct: number;
  hasDiscount: boolean;
  v: number;
  s: number;
  i: number;
  vsiCode: string;
  segmentKey: VsiSegmentKey;
  segmentLabel: string;
  segmentColor: string;
  storeScore: number;
};

export type VsiGroupSummary = {
  key: VsiSegmentKey;
  name: string;
  description: string;
  color: string;
  rule: string;
  productCount: number;
  sharePct: number;
  periodViews: number;
  periodQty: number;
  periodRevenue: number;
  conversionPct: number | null;
};

export type ProductsAnalyticsPayload = {
  kpis: {
    active: number;
    inStock: number;
    lowStock: number;
    noSales: number;
    periodRevenue: number;
    periodViews: number;
    withDiscount: number;
    searches: number;
  };
  engagement: {
    reviewsPending: number;
    reviewsApproved: number;
    unansweredQuestions: number;
    periodSearches: number;
  };
  periodAnalysis: {
    avgConversion: number;
    noViews: number;
    viewsNoSales: number;
    noSales: number;
  };
  vsiGroups: VsiGroupSummary[];
  vsiDistribution: NamedValue[];
  topRevenue: SeriesPoint[];
  groupCompare: SeriesPoint[];
  groupDaily: SeriesPoint[];
  categorySales: SeriesPoint[];
  categoryViews: SeriesPoint[];
  stockDist: NamedValue[];
  topSales: SeriesPoint[];
  topViews: SeriesPoint[];
  topSearched: SeriesPoint[];
  lists: {
    topSales: ProductAnalyticsRow[];
    topViews: ProductAnalyticsRow[];
    topConversion: ProductAnalyticsRow[];
    topSearched: ProductAnalyticsRow[];
    noViews: ProductAnalyticsRow[];
    viewsNoSales: ProductAnalyticsRow[];
  };
  categoryTable: Array<{
    id: string;
    name: string;
    productCount: number;
    revenue: number;
    views: number;
    qty: number;
    lowStock: number;
  }>;
  products: ProductAnalyticsRow[];
  lowStockAlerts: Array<{
    productId: string;
    name: string;
    sku: string;
    locationId: LocationId;
    locationName: string;
    stock: number;
    minStock: number;
  }>;
  searchTerms: SeriesPoint[];
};

function stockForFilter(product: Product, locationId: LocationId | "all") {
  if (locationId === "all") return getProductTotalStock(product);
  return product.stock[locationId] ?? 0;
}

function scaleSeed(
  seed: ProductMetricSeed,
  filter: AnalyticsFilterState,
): ProductMetricSeed {
  const presetFactor: Record<string, number> = {
    today: 0.04,
    "7d": 0.22,
    "30d": 1,
    "90d": 2.6,
    "365d": 8.5,
    ytd: 5.2,
  };
  const tf = presetFactor[filter.datePreset] ?? 1;

  let channelFactor = 1;
  let onlineQty = seed.onlineQty;
  let instoreQty = seed.instoreQty;
  let wholesaleQty = seed.wholesaleQty;

  if (filter.channel === "online") {
    channelFactor = seed.periodQty > 0 ? seed.onlineQty / seed.periodQty : 0.35;
    instoreQty = 0;
    wholesaleQty = 0;
  } else if (filter.channel === "instore") {
    channelFactor = seed.periodQty > 0 ? seed.instoreQty / seed.periodQty : 0.4;
    onlineQty = 0;
    wholesaleQty = 0;
  } else if (filter.channel === "wholesale") {
    channelFactor = seed.periodQty > 0 ? seed.wholesaleQty / seed.periodQty : 0.15;
    onlineQty = 0;
    instoreQty = 0;
  }

  const locFactor =
    filter.locationId === "all" || filter.locationId === "LOC-WH"
      ? 1
      : filter.locationId === "LOC-ON"
        ? 0.35
        : filter.locationId === "LOC-VN"
          ? 0.28
          : filter.locationId === "LOC-EK"
            ? 0.22
            : 0.2;

  const f = tf * channelFactor * locFactor;
  const periodQty = Math.max(
    0,
    Math.round((onlineQty + instoreQty + wholesaleQty) * tf * locFactor),
  );

  return {
    ...seed,
    periodViews: Math.round(seed.periodViews * tf * (filter.channel === "instore" ? 0.15 : locFactor)),
    lifetimeViews: seed.lifetimeViews,
    periodQty,
    periodRevenue: Math.round(seed.periodRevenue * f),
    onlineQty: Math.round(onlineQty * tf * locFactor),
    instoreQty: Math.round(instoreQty * tf * locFactor),
    wholesaleQty: Math.round(wholesaleQty * tf * locFactor),
    searches: Math.round(seed.searches * tf * (filter.channel === "instore" ? 0.2 : 1)),
  };
}

function buildRows(filter: AnalyticsFilterState): ProductAnalyticsRow[] {
  const seeds = products.map((p, index) =>
    scaleSeed(buildProductMetricSeed(p.id, p.sellPrice, index), filter),
  );

  const viewsList = seeds.map((s) => s.periodViews).sort((a, b) => a - b);
  const qtyList = seeds.map((s) => s.periodQty).sort((a, b) => a - b);
  const interestList = seeds
    .map((s) =>
      s.periodViews > 0 ? (s.periodQty / s.periodViews) * 100 : s.lifetimeViews / 1000,
    )
    .sort((a, b) => a - b);

  return products.map((product, index) => {
    const seed = seeds[index]!;
    const interestRaw =
      seed.periodViews > 0
        ? (seed.periodQty / seed.periodViews) * 100
        : seed.lifetimeViews / 1000;
    const v = quintileScore(seed.periodViews, viewsList);
    const s = quintileScore(seed.periodQty, qtyList);
    const i = quintileScore(interestRaw, interestList);
    const seg = segmentKey(v, s, i);
    const stockTotal = stockForFilter(product, filter.locationId);
    const lowStockLocations = (
      Object.keys(product.stock) as LocationId[]
    ).filter(
      (loc) =>
        loc !== "LOC-WH" &&
        product.stock[loc] > 0 &&
        product.stock[loc] < product.minStock / 5 + 8,
    );
    // also flag locations at/below proportional min
    const lowLocs = (Object.keys(product.stock) as LocationId[]).filter((loc) => {
      if (loc === "LOC-WH") return false;
      if (filter.locationId !== "all" && loc !== filter.locationId) return false;
      return product.stock[loc] <= Math.max(2, Math.round(product.minStock * 0.25));
    });

    const qtyTotal = seed.onlineQty + seed.instoreQty + seed.wholesaleQty || 1;
    const storeScore = Math.min(
      5,
      Math.max(1, Math.round((seed.instoreQty / qtyTotal) * 5)),
    );

    return {
      id: product.id,
      sku: product.sku,
      name: product.name,
      category: categoryMap[product.categoryId]?.name ?? product.categoryId,
      categoryId: product.categoryId,
      brand: brandMap[product.brandId]?.name ?? product.brandId,
      status: product.status === "active" ? "فعال" : "غیرفعال",
      sellPrice: product.sellPrice,
      stockTotal,
      stockByLocation: { ...product.stock },
      lowStockLocations: lowLocs.length ? lowLocs : lowStockLocations,
      periodViews: seed.periodViews,
      lifetimeViews: seed.lifetimeViews,
      periodQty: seed.periodQty,
      periodRevenue: seed.periodRevenue,
      searches: seed.searches,
      conversionPct:
        seed.periodViews > 0
          ? Number(((seed.periodQty / seed.periodViews) * 100).toFixed(2))
          : 0,
      onlineQty: seed.onlineQty,
      instoreQty: seed.instoreQty,
      wholesaleQty: seed.wholesaleQty,
      onlineSharePct: Number(((seed.onlineQty / qtyTotal) * 100).toFixed(1)),
      instoreSharePct: Number(((seed.instoreQty / qtyTotal) * 100).toFixed(1)),
      hasDiscount: seed.hasDiscount,
      v,
      s,
      i,
      vsiCode: `${v}${s}${i}`,
      segmentKey: seg,
      segmentLabel: VSI_SEGMENTS[seg].label,
      segmentColor: VSI_SEGMENTS[seg].color,
      storeScore,
    };
  });
}

function hashDay(iso: string, key: string) {
  let h = 0;
  const s = iso + key;
  for (let i = 0; i < s.length; i += 1) h = (h * 33 + s.charCodeAt(i)) >>> 0;
  return (h % 1000) / 1000;
}

export function buildProductsAnalyticsPayload(
  filter: AnalyticsFilterState,
  selectedGroup: VsiSegmentKey | "all" = "all",
): ProductsAnalyticsPayload {
  const rows = buildRows(filter);
  const active = rows.filter((r) => r.status === "فعال").length;
  const inStock = rows.filter((r) => r.stockTotal > 0).length;
  const lowStock = rows.filter((r) => r.lowStockLocations.length > 0).length;
  const noSales = rows.filter((r) => r.periodQty === 0).length;
  const periodRevenue = rows.reduce((s, r) => s + r.periodRevenue, 0);
  const periodViews = rows.reduce((s, r) => s + r.periodViews, 0);
  const withDiscount = rows.filter((r) => r.hasDiscount).length;
  const searches = rows.reduce((s, r) => s + r.searches, 0);
  const noViews = rows.filter((r) => r.periodViews === 0).length;
  const viewsNoSales = rows.filter((r) => r.periodViews > 0 && r.periodQty === 0).length;
  const withViews = rows.filter((r) => r.periodViews > 0);
  const avgConversion =
    withViews.length > 0
      ? Number(
          (
            withViews.reduce((s, r) => s + r.conversionPct, 0) / withViews.length
          ).toFixed(2),
        )
      : 0;

  const engagementSeed = rows.reduce(
    (acc, r, idx) => {
      const base = buildProductMetricSeed(r.id, r.sellPrice, idx);
      return {
        reviewsPending: acc.reviewsPending + base.reviewsPending,
        reviewsApproved: acc.reviewsApproved + base.reviewsApproved,
        unansweredQuestions: acc.unansweredQuestions + base.unansweredQuestions,
      };
    },
    { reviewsPending: 0, reviewsApproved: 0, unansweredQuestions: 0 },
  );

  const vsiGroups: VsiGroupSummary[] = VSI_SEGMENT_ORDER.map((key) => {
    const items = rows.filter((r) => r.segmentKey === key);
    const views = items.reduce((s, r) => s + r.periodViews, 0);
    const qty = items.reduce((s, r) => s + r.periodQty, 0);
    const revenue = items.reduce((s, r) => s + r.periodRevenue, 0);
    const info = VSI_SEGMENTS[key];
    return {
      key,
      name: info.label,
      description: info.description,
      color: info.color,
      rule: info.rule,
      productCount: items.length,
      sharePct: Number(((items.length / Math.max(1, rows.length)) * 100).toFixed(1)),
      periodViews: views,
      periodQty: qty,
      periodRevenue: revenue,
      conversionPct: views > 0 ? Number(((qty / views) * 100).toFixed(1)) : null,
    };
  });

  const groupRows =
    selectedGroup === "all"
      ? rows
      : rows.filter((r) => r.segmentKey === selectedGroup);

  const days = eachDayInRange(
    filter.datePreset === "365d" || filter.datePreset === "ytd"
      ? "30d"
      : filter.datePreset === "90d"
        ? "30d"
        : filter.datePreset,
  );
  const groupDaily: SeriesPoint[] = days.map((iso) => {
    const label = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(`${iso}T12:00:00`));
    const baseViews = groupRows.reduce((s, r) => s + r.periodViews, 0) / Math.max(1, days.length);
    const baseSales = groupRows.reduce((s, r) => s + r.periodQty, 0) / Math.max(1, days.length);
    const wobble = 0.65 + hashDay(iso, selectedGroup) * 0.7;
    return {
      label,
      views: Math.round(baseViews * wobble),
      sales: Math.round(baseSales * wobble),
    };
  });

  const categoryTable = categories.map((cat) => {
    const items = rows.filter((r) => r.categoryId === cat.id);
    return {
      id: cat.id,
      name: cat.name,
      productCount: items.length,
      revenue: items.reduce((s, r) => s + r.periodRevenue, 0),
      views: items.reduce((s, r) => s + r.periodViews, 0),
      qty: items.reduce((s, r) => s + r.periodQty, 0),
      lowStock: items.filter((r) => r.lowStockLocations.length > 0).length,
    };
  });

  const lowStockAlerts = rows.flatMap((r) =>
    r.lowStockLocations.map((loc) => ({
      productId: r.id,
      name: r.name,
      sku: r.sku,
      locationId: loc,
      locationName: getLocationName(loc),
      stock: r.stockByLocation[loc],
      minStock: Math.max(2, Math.round((products.find((p) => p.id === r.id)?.minStock ?? 20) * 0.25)),
    })),
  );

  const okStock = rows.filter((r) => r.stockTotal > 0 && r.lowStockLocations.length === 0).length;
  const zeroStock = rows.filter((r) => r.stockTotal === 0).length;

  return {
    kpis: {
      active,
      inStock,
      lowStock,
      noSales,
      periodRevenue,
      periodViews,
      withDiscount,
      searches,
    },
    engagement: {
      ...engagementSeed,
      periodSearches: searches,
    },
    periodAnalysis: {
      avgConversion,
      noViews,
      viewsNoSales,
      noSales,
    },
    vsiGroups,
    vsiDistribution: vsiGroups.map((g) => ({
      name: g.name,
      value: g.productCount,
      color: g.color,
    })),
    topRevenue: [...rows]
      .sort((a, b) => b.periodRevenue - a.periodRevenue)
      .slice(0, 10)
      .map((r) => ({
        name: r.name.length > 18 ? `${r.name.slice(0, 18)}…` : r.name,
        value: r.periodRevenue,
      })),
    groupCompare: vsiGroups.map((g) => ({
      name: g.name,
      views: g.periodViews,
      sales: g.periodQty,
    })),
    groupDaily,
    categorySales: categoryTable
      .slice()
      .sort((a, b) => b.revenue - a.revenue)
      .map((c) => ({ name: c.name, value: c.revenue })),
    categoryViews: categoryTable
      .slice()
      .sort((a, b) => b.views - a.views)
      .map((c) => ({ name: c.name, value: c.views })),
    stockDist: [
      { name: "موجود کافی", value: okStock, color: "#10b981" },
      { name: "موجودی کم", value: lowStock, color: "#f97316" },
      { name: "ناموجود", value: zeroStock, color: "#ef4444" },
    ],
    topSales: [...rows]
      .sort((a, b) => b.periodQty - a.periodQty)
      .slice(0, 8)
      .map((r) => ({
        name: r.name.length > 16 ? `${r.name.slice(0, 16)}…` : r.name,
        value: r.periodQty,
      })),
    topViews: [...rows]
      .sort((a, b) => b.periodViews - a.periodViews)
      .slice(0, 8)
      .map((r) => ({
        name: r.name.length > 16 ? `${r.name.slice(0, 16)}…` : r.name,
        value: r.periodViews,
      })),
    topSearched: [...rows]
      .sort((a, b) => b.searches - a.searches)
      .slice(0, 8)
      .map((r) => ({
        name: r.name.length > 16 ? `${r.name.slice(0, 16)}…` : r.name,
        value: r.searches,
      })),
    lists: {
      topSales: [...rows].sort((a, b) => b.periodQty - a.periodQty).slice(0, 5),
      topViews: [...rows].sort((a, b) => b.periodViews - a.periodViews).slice(0, 5),
      topConversion: [...rows]
        .filter((r) => r.periodViews > 20)
        .sort((a, b) => b.conversionPct - a.conversionPct)
        .slice(0, 5),
      topSearched: [...rows].sort((a, b) => b.searches - a.searches).slice(0, 5),
      noViews: rows.filter((r) => r.periodViews === 0).slice(0, 5),
      viewsNoSales: rows
        .filter((r) => r.periodViews > 0 && r.periodQty === 0)
        .slice(0, 5),
    },
    categoryTable,
    products: rows,
    lowStockAlerts,
    searchTerms: SEARCH_TERMS.map((term, i) => ({
      name: term,
      value: Math.round(searches * (0.14 - i * 0.01) * (0.8 + (i % 3) * 0.1)),
    })),
  };
}

export function getProductFocusDonut(row: ProductAnalyticsRow): NamedValue[] {
  const sales = row.periodQty;
  const leftoverViews = Math.max(0, row.periodViews - sales);
  return [
    { name: "فروش (واحد)", value: sales, color: "#0f766e" },
    { name: "بازدید بدون خرید", value: leftoverViews, color: "#94a3b8" },
  ];
}
