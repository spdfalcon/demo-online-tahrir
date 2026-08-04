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
  dailySalesSeries,
  locationAmount,
  type DailySalesRow,
} from "@/lib/data/analytics/sales-series";
import { expenses } from "@/lib/data/expenses";
import { channelColors, channelLabels } from "@/lib/data/channels";
import { getLocationName } from "@/lib/data/locations";
import { matchLocation } from "@/lib/reports/filters";
import type { Channel, LocationId } from "@/lib/types";

export type PlLine = {
  key: string;
  label: string;
  amount: number;
  kind: "revenue" | "cost" | "total" | "expense";
};

export type ProfitLossReportPayload = {
  meta: { id: "profit-loss"; title: string; kind: "B" };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  statement: PlLine[];
  dailyProfit: SeriesPoint[];
  waterfall: NamedValue[];
  expenseMix: NamedValue[];
  channelMargins: Array<{
    channel: string;
    revenue: number;
    cogs: number;
    gross: number;
    marginPct: number;
    color: string;
  }>;
  locationMargins: Array<{
    locationId: LocationId;
    name: string;
    revenue: number;
    gross: number;
    expenses: number;
    net: number;
    marginPct: number;
  }>;
  couponImpact: Array<{
    code: string;
    uses: number;
    gross: number;
    discount: number;
    estimatedProfit: number;
  }>;
};

function scaleRow(row: DailySalesRow, filter: AnalyticsFilterState): DailySalesRow {
  let factor = 1;
  if (filter.locationId !== "all" && filter.locationId !== "LOC-WH") {
    const locAmt = locationAmount(row, filter.locationId);
    factor = row.gross > 0 ? locAmt / row.gross : 0;
  }
  if (filter.channel !== "all") {
    factor *= row.gross > 0 ? row[filter.channel] / row.gross : 0;
  }
  const s = (n: number) => Math.round(n * factor);
  return {
    ...row,
    gross: s(row.gross),
    net: s(row.net),
    discount: s(row.discount),
    couponDiscount: s(row.couponDiscount),
    online: s(row.online),
    instore: s(row.instore),
    wholesale: s(row.wholesale),
    locOn: s(row.locOn),
    locVn: s(row.locVn),
    locEk: s(row.locEk),
    locSh: s(row.locSh),
  };
}

export function buildProfitLossAnalyticsPayload(
  filter: AnalyticsFilterState,
): ProfitLossReportPayload {
  const rows = dailySalesSeries
    .filter((r) => inAnalyticsRange(`${r.date}T12:00:00`, filter.datePreset))
    .map((r) => scaleRow(r, filter));

  const revenue = rows.reduce((s, r) => s + r.gross, 0);
  const discount = rows.reduce((s, r) => s + r.discount, 0);
  const couponDiscount = rows.reduce((s, r) => s + r.couponDiscount, 0);
  const netSales = rows.reduce((s, r) => s + r.net, 0);
  // COGS ~ 62% of net for demo
  const cogs = Math.round(netSales * 0.62);
  const grossProfit = netSales - cogs;

  const expenseRows = expenses.filter((e) => {
    if (!inAnalyticsRange(e.date, filter.datePreset)) return false;
    if (!matchLocation(e.locationId, filter.locationId)) return false;
    // expenses don't have channel; soft-scale when channel filtered
    return true;
  });
  let expenseTotal = expenseRows.reduce((s, e) => s + e.amount, 0);
  if (filter.channel === "online") expenseTotal = Math.round(expenseTotal * 0.35);
  else if (filter.channel === "instore")
    expenseTotal = Math.round(expenseTotal * 0.55);
  else if (filter.channel === "wholesale")
    expenseTotal = Math.round(expenseTotal * 0.25);

  const netProfit = grossProfit - expenseTotal;
  const marginPct =
    netSales > 0 ? Math.round((grossProfit / netSales) * 1000) / 10 : 0;

  const kpis: AnalyticsKpi[] = [
    {
      id: "rev",
      title: "درآمد ناخالص",
      value: revenue,
      format: "money",
      hint: `بازه ${analyticsPresetLabel(filter.datePreset)}`,
      accent: "teal",
    },
    {
      id: "cogs",
      title: "بهای تمام‌شده",
      value: cogs,
      format: "money",
      accent: "rose",
    },
    {
      id: "gross",
      title: "سود ناخالص",
      value: grossProfit,
      format: "money",
      hint: `حاشیه ${marginPct}٪`,
      accent: "blue",
    },
    {
      id: "discount",
      title: "کل تخفیف",
      value: discount,
      format: "money",
      hint: `کوپن: ${couponDiscount.toLocaleString("fa-IR")}`,
      accent: "violet",
    },
    {
      id: "expense",
      title: "هزینه‌ها",
      value: expenseTotal,
      format: "money",
      accent: "amber",
    },
    {
      id: "net",
      title: "سود تخمینی",
      value: netProfit,
      format: "money",
      accent: netProfit >= 0 ? "teal" : "rose",
    },
  ];

  const statement: PlLine[] = [
    { key: "gross", label: "فروش ناخالص", amount: revenue, kind: "revenue" },
    { key: "disc", label: "تخفیف‌ها", amount: -discount, kind: "cost" },
    { key: "net", label: "فروش خالص", amount: netSales, kind: "total" },
    { key: "cogs", label: "بهای تمام‌شده", amount: -cogs, kind: "cost" },
    { key: "gp", label: "سود ناخالص", amount: grossProfit, kind: "total" },
    { key: "exp", label: "هزینه‌های عملیاتی", amount: -expenseTotal, kind: "expense" },
    { key: "np", label: "سود تخمینی خالص", amount: netProfit, kind: "total" },
  ];

  const days = eachDayInRange(filter.datePreset).slice(-14);
  const dailyProfit: SeriesPoint[] = days.map((date) => {
    const row = rows.find((r) => r.date === date);
    const dayNet = row?.net ?? 0;
    const dayCogs = Math.round(dayNet * 0.62);
    const dayExp = Math.round(expenseTotal / Math.max(days.length, 1));
    const label = row?.label ?? date.slice(5);
    return {
      label,
      profit: dayNet - dayCogs - dayExp,
      gross: dayNet - dayCogs,
    };
  });

  const waterfall: NamedValue[] = [
    { name: "فروش خالص", value: netSales, color: "#0f766e" },
    { name: "بهای تمام‌شده", value: cogs, color: "#e11d48" },
    { name: "سود ناخالص", value: grossProfit, color: "#2563eb" },
    { name: "هزینه", value: expenseTotal, color: "#d97706" },
    { name: "سود خالص", value: Math.max(netProfit, 0), color: "#7c3aed" },
  ];

  const expenseByCat = new Map<string, number>();
  for (const e of expenseRows) {
    const key = e.categoryId;
    expenseByCat.set(key, (expenseByCat.get(key) ?? 0) + e.amount);
  }
  const catColors: Record<string, string> = {
    "ec-rent": "#0f766e",
    "ec-salary": "#2563eb",
    "ec-shipping": "#d97706",
    "ec-packaging": "#7c3aed",
    "ec-ads": "#e11d48",
    "ec-utilities": "#0891b2",
    "ec-supplies": "#64748b",
  };
  const catNames: Record<string, string> = {
    "ec-rent": "اجاره",
    "ec-salary": "حقوق",
    "ec-shipping": "حمل",
    "ec-packaging": "بسته‌بندی",
    "ec-ads": "تبلیغات",
    "ec-utilities": "قبوض",
    "ec-supplies": "ملزومات",
  };
  const expenseMix: NamedValue[] = [...expenseByCat.entries()].map(
    ([id, value]) => ({
      name: catNames[id] ?? id,
      value:
        filter.channel === "all"
          ? value
          : Math.round(
              value *
                (filter.channel === "online"
                  ? 0.35
                  : filter.channel === "instore"
                    ? 0.55
                    : 0.25),
            ),
      color: catColors[id] ?? "#64748b",
    }),
  );

  const channels: Channel[] = ["online", "instore", "wholesale"];
  const channelMargins = channels.map((ch) => {
    const rev = rows.reduce((s, r) => s + r[ch], 0);
    const cost = Math.round(rev * 0.62);
    const gross = rev - cost;
    return {
      channel: channelLabels[ch],
      revenue: rev,
      cogs: cost,
      gross,
      marginPct: rev > 0 ? Math.round((gross / rev) * 1000) / 10 : 0,
      color: channelColors[ch],
    };
  });

  const locs: LocationId[] = ["LOC-ON", "LOC-VN", "LOC-EK", "LOC-SH"];
  const locationMargins = locs.map((loc) => {
    const rev = rows.reduce((s, r) => s + locationAmount(r, loc), 0);
    const gross = Math.round(rev * 0.38);
    const locExp = expenseRows
      .filter((e) => e.locationId === loc)
      .reduce((s, e) => s + e.amount, 0);
    const net = gross - locExp;
    return {
      locationId: loc,
      name: getLocationName(loc),
      revenue: rev,
      gross,
      expenses: locExp,
      net,
      marginPct: rev > 0 ? Math.round((gross / rev) * 1000) / 10 : 0,
    };
  });

  const couponImpact = [
    {
      code: "SCHOOL1405",
      uses: Math.round(186 * (filter.channel === "instore" ? 0.1 : 1)),
      gross: 42_000_000,
      discount: 6_300_000,
      estimatedProfit: 9_800_000,
    },
    {
      code: "WELCOME50",
      uses: Math.round(420 * (filter.channel === "instore" ? 0.05 : 1)),
      gross: 28_000_000,
      discount: 21_000_000,
      estimatedProfit: 4_200_000,
    },
    {
      code: "CART10",
      uses: 95,
      gross: 12_500_000,
      discount: 1_250_000,
      estimatedProfit: 3_100_000,
    },
    {
      code: "ORG8",
      uses: Math.round(34 * (filter.channel === "online" ? 0.4 : 1)),
      gross: 55_000_000,
      discount: 4_400_000,
      estimatedProfit: 12_000_000,
    },
  ].filter((c) => c.uses > 0);

  return {
    meta: { id: "profit-loss", title: "سود و زیان", kind: "B" },
    filterApplied: filter,
    empty: revenue === 0,
    kpis,
    statement,
    dailyProfit,
    waterfall,
    expenseMix,
    channelMargins,
    locationMargins,
    couponImpact,
  };
}
