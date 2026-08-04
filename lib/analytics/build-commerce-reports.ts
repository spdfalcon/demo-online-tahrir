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
  carts,
  cartOwnerTypeLabels,
  siteAccounts,
  wishlistItems,
  wishlistLists,
  type CartRow,
  type SiteAccount,
  type WishlistItem,
} from "@/lib/data/analytics/commerce-online";

export type CartReportPayload = {
  meta: { id: "cart"; title: string; kind: "A"; onlineOnly: true };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  dailyTrend: SeriesPoint[];
  ownerMix: NamedValue[];
  rows: CartRow[];
};

export type WishlistReportPayload = {
  meta: { id: "wishlist"; title: string; kind: "A"; onlineOnly: true };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  topProducts: SeriesPoint[];
  dailyTrend: SeriesPoint[];
  items: WishlistItem[];
  lists: typeof wishlistLists;
};

export type AccountsReportPayload = {
  meta: { id: "accounts"; title: string; kind: "B" };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  statusMix: NamedValue[];
  regTrend: SeriesPoint[];
  rows: SiteAccount[];
};

function filterCarts(filter: AnalyticsFilterState): CartRow[] {
  // Type A: always online — ignore channel/location that would invent instore carts
  return carts.filter((c) =>
    inAnalyticsRange(c.updatedAt, filter.datePreset),
  );
}

export function buildCartAnalyticsPayload(
  filter: AnalyticsFilterState,
): CartReportPayload {
  const rows = filterCarts(filter);
  const active = rows.filter((r) => r.active).length;
  const abandoned = rows.filter((r) => r.abandoned).length;
  const value = rows.reduce((s, r) => s + r.value, 0);
  const items = rows.reduce((s, r) => s + r.itemCount, 0);

  const kpis: AnalyticsKpi[] = [
    {
      id: "carts",
      title: "سبد در بازه",
      value: rows.length,
      format: "number",
      hint: analyticsPresetLabel(filter.datePreset),
      accent: "teal",
    },
    {
      id: "active",
      title: "فعال",
      value: active,
      format: "number",
      accent: "blue",
    },
    {
      id: "abandoned",
      title: "رهاشده",
      value: abandoned,
      format: "number",
      hint: "عمر > ۱۶ ساعت یا غیرفعال",
      accent: "rose",
    },
    {
      id: "value",
      title: "ارزش سبدها",
      value: value,
      format: "money",
      accent: "amber",
    },
    {
      id: "items",
      title: "اقلام",
      value: items,
      format: "number",
      accent: "violet",
    },
  ];

  const byDay = new Map<string, number>();
  for (const r of rows) {
    const d = r.updatedAt.slice(0, 10);
    byDay.set(d, (byDay.get(d) ?? 0) + 1);
  }
  const dailyTrend: SeriesPoint[] = [...byDay.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([date, count]) => ({
      label: new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(`${date}T12:00:00`)),
      count,
    }));

  const ownerMix: NamedValue[] = [
    {
      name: cartOwnerTypeLabels.registered,
      value: rows.filter((r) => r.ownerType === "registered").length,
      color: "#0f766e",
    },
    {
      name: cartOwnerTypeLabels.guest,
      value: rows.filter((r) => r.ownerType === "guest").length,
      color: "#d97706",
    },
  ];

  return {
    meta: {
      id: "cart",
      title: "سبد خرید",
      kind: "A",
      onlineOnly: true,
    },
    filterApplied: { ...filter, channel: "online", locationId: "LOC-ON" },
    empty: rows.length === 0,
    kpis,
    dailyTrend,
    ownerMix,
    rows: rows.sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)),
  };
}

export function buildWishlistAnalyticsPayload(
  filter: AnalyticsFilterState,
): WishlistReportPayload {
  const items = wishlistItems.filter((i) =>
    inAnalyticsRange(i.addedAt, filter.datePreset),
  );
  const lists = wishlistLists.filter((l) =>
    inAnalyticsRange(l.updatedAt, filter.datePreset),
  );

  const productCounts = new Map<string, number>();
  for (const i of items) {
    productCounts.set(i.productName, (productCounts.get(i.productName) ?? 0) + 1);
  }
  const topProducts: SeriesPoint[] = [...productCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, value]) => ({
      name: name.length > 18 ? `${name.slice(0, 16)}…` : name,
      value,
    }));

  const byDay = new Map<string, number>();
  for (const i of items) {
    const d = i.addedAt.slice(0, 10);
    byDay.set(d, (byDay.get(d) ?? 0) + 1);
  }
  const dailyTrend: SeriesPoint[] = [...byDay.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({
      label: new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(`${date}T12:00:00`)),
      count,
    }));

  const kpis: AnalyticsKpi[] = [
    {
      id: "lists",
      title: "لیست علاقه‌مندی",
      value: lists.length || wishlistLists.length,
      format: "number",
      accent: "rose",
    },
    {
      id: "items",
      title: "آیتم‌ها",
      value: items.length,
      format: "number",
      hint: analyticsPresetLabel(filter.datePreset),
      accent: "violet",
    },
    {
      id: "users",
      title: "کاربران",
      value: new Set(items.map((i) => i.mobile)).size,
      format: "number",
      accent: "teal",
    },
    {
      id: "top",
      title: "محصولات داغ",
      value: topProducts.length,
      format: "number",
      accent: "amber",
    },
  ];

  return {
    meta: {
      id: "wishlist",
      title: "علاقه‌مندی‌ها",
      kind: "A",
      onlineOnly: true,
    },
    filterApplied: { ...filter, channel: "online", locationId: "LOC-ON" },
    empty: items.length === 0,
    kpis,
    topProducts,
    dailyTrend,
    items,
    lists: lists.length ? lists : wishlistLists,
  };
}

export function buildAccountsAnalyticsPayload(
  filter: AnalyticsFilterState,
): AccountsReportPayload {
  let rows = siteAccounts.filter((a) =>
    inAnalyticsRange(a.registeredAt, filter.datePreset) ||
    inAnalyticsRange(a.lastLoginAt, filter.datePreset),
  );

  if (filter.channel !== "all") {
    rows = rows.filter(
      (a) =>
        a.preferredChannel === filter.channel ||
        (filter.channel === "instore" && a.hasInstorePurchase),
    );
  }
  if (filter.locationId !== "all") {
    rows = rows.filter(
      (a) =>
        !a.nearestLocationId || a.nearestLocationId === filter.locationId,
    );
  }

  const active = rows.filter((r) => r.status === "active").length;
  const withAddress = rows.filter((r) => r.addressCount > 0).length;
  const linkedInstore = rows.filter((r) => r.hasInstorePurchase).length;

  const kpis: AnalyticsKpi[] = [
    {
      id: "total",
      title: "حساب‌ها",
      value: rows.length,
      format: "number",
      hint: analyticsPresetLabel(filter.datePreset),
      accent: "teal",
    },
    {
      id: "active",
      title: "فعال",
      value: active,
      format: "number",
      accent: "blue",
    },
    {
      id: "address",
      title: "دارای آدرس",
      value: withAddress,
      format: "number",
      accent: "violet",
    },
    {
      id: "instore",
      title: "خرید حضوری (موبایل)",
      value: linkedInstore,
      format: "number",
      hint: "اتصال اختیاری به صندوق",
      accent: "amber",
    },
  ];

  const statusMix: NamedValue[] = [
    {
      name: "فعال",
      value: rows.filter((r) => r.status === "active").length,
      color: "#0f766e",
    },
    {
      name: "در انتظار",
      value: rows.filter((r) => r.status === "pending").length,
      color: "#f59e0b",
    },
    {
      name: "غیرفعال",
      value: rows.filter((r) => r.status === "inactive").length,
      color: "#64748b",
    },
  ];

  const byMonth = new Map<string, number>();
  for (const a of siteAccounts) {
    const m = a.registeredAt.slice(0, 7);
    byMonth.set(m, (byMonth.get(m) ?? 0) + 1);
  }
  const regTrend: SeriesPoint[] = [...byMonth.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([month, count]) => ({
      label: month.slice(5),
      count,
    }));

  return {
    meta: { id: "accounts", title: "حساب‌ها", kind: "B" },
    filterApplied: filter,
    empty: rows.length === 0,
    kpis,
    statusMix,
    regTrend,
    rows: rows.sort(
      (a, b) => +new Date(b.lastLoginAt) - +new Date(a.lastLoginAt),
    ),
  };
}
