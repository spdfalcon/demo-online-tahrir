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
import { dailySalesSeries } from "@/lib/data/analytics/sales-series";
import { sales } from "@/lib/data/sales";
import { getLocationName } from "@/lib/data/locations";
import { matchChannel, matchLocation } from "@/lib/reports/filters";
import type { Channel, LocationId, PaymentStatus, ShipmentStatus } from "@/lib/types";

export type OrderSla =
  | "on_time"
  | "late"
  | "instant"
  | "pending"
  | "n_a";

export type OrderAnalyticsRow = {
  id: string;
  code: string;
  customer: string;
  mobile: string;
  channel: Channel;
  locationId: LocationId;
  locationName: string;
  paymentStatus: PaymentStatus;
  shipmentStatus?: ShipmentStatus;
  amount: number;
  date: string;
  sla: OrderSla;
  slaLabel: string;
  cancelled: boolean;
};

export type OrdersReportPayload = {
  meta: { id: "orders"; title: string; kind: "B" };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  dailyTrend: SeriesPoint[];
  statusMix: NamedValue[];
  slaMix: NamedValue[];
  rows: OrderAnalyticsRow[];
};

const paymentLabels: Record<PaymentStatus, string> = {
  paid: "پرداخت‌شده",
  partial: "جزئی",
  credit: "نسیه",
  pending: "در انتظار",
};

const shipLabels: Partial<Record<ShipmentStatus, string>> = {
  queued: "در صف",
  preparing: "آماده‌سازی",
  shipped: "ارسال‌شده",
  delivered: "تحویل",
};

function slaFor(sale: (typeof sales)[number]): { sla: OrderSla; label: string } {
  if (sale.channel === "instore") {
    return { sla: "instant", label: "تحویل فوری" };
  }
  if (sale.paymentStatus === "pending") {
    return { sla: "pending", label: "در انتظار پرداخت" };
  }
  if (!sale.shipmentStatus) {
    return { sla: "n_a", label: "—" };
  }
  if (sale.shipmentStatus === "delivered") {
    return { sla: "on_time", label: "به‌موقع" };
  }
  if (sale.shipmentStatus === "shipped") {
    return { sla: "on_time", label: "در مسیر" };
  }
  if (sale.shipmentStatus === "queued") {
    return { sla: "late", label: "معوق آماده‌سازی" };
  }
  return { sla: "pending", label: "در پردازش" };
}

function mobileFor(name: string) {
  const map: Record<string, string> = {
    "سارا محمدی": "09121234567",
    "پویا رضایی": "09012345678",
    "مریم حسینی": "09370001122",
    "رضا کریمی": "09351239876",
    "نازنین احمدی": "09191112233",
    "حسین باقری": "09126667788",
    "الهام کاظمی": "09021998877",
    "علی نوری": "09120003344",
  };
  return map[name] ?? "09XXXXXXXXX";
}

export function buildOrdersAnalyticsPayload(
  filter: AnalyticsFilterState,
): OrdersReportPayload {
  const filteredSales = sales.filter((s) => {
    if (!inAnalyticsRange(s.date, filter.datePreset)) return false;
    if (!matchLocation(s.locationId, filter.locationId)) return false;
    if (!matchChannel(s.channel, filter.channel)) return false;
    return true;
  });

  const rows: OrderAnalyticsRow[] = filteredSales.map((s) => {
    const { sla, label } = slaFor(s);
    return {
      id: s.id,
      code: s.invoiceNo,
      customer: s.customer,
      mobile: mobileFor(s.customer),
      channel: s.channel,
      locationId: s.locationId,
      locationName: getLocationName(s.locationId),
      paymentStatus: s.paymentStatus,
      shipmentStatus: s.shipmentStatus,
      amount: s.amount,
      date: s.date,
      sla,
      slaLabel: label,
      cancelled: false,
    };
  });

  // Soft cancel rate from series for KPI
  const series = dailySalesSeries.filter((r) =>
    inAnalyticsRange(`${r.date}T12:00:00`, filter.datePreset),
  );
  let chFactor = 1;
  if (filter.channel === "online") chFactor = 0.45;
  else if (filter.channel === "instore") chFactor = 0.4;
  else if (filter.channel === "wholesale") chFactor = 0.15;

  const cancelled = Math.round(
    series.reduce((s, r) => s + r.ordersCancelled, 0) * chFactor * 0.02,
  );
  const pendingShip = rows.filter(
    (r) =>
      r.channel === "online" &&
      (r.shipmentStatus === "queued" || r.shipmentStatus === "preparing"),
  ).length;
  const revenue = rows.reduce((s, r) => s + r.amount, 0);
  const lateCount = rows.filter((r) => r.sla === "late").length;

  const kpis: AnalyticsKpi[] = [
    {
      id: "count",
      title: "سفارش / فاکتور",
      value: rows.length,
      format: "number",
      hint: analyticsPresetLabel(filter.datePreset),
      accent: "teal",
    },
    {
      id: "revenue",
      title: "درآمد",
      value: revenue,
      format: "money",
      accent: "blue",
    },
    {
      id: "pending",
      title: "معلق ارسال",
      value: pendingShip,
      format: "number",
      hint: "فقط آنلاین",
      accent: "amber",
    },
    {
      id: "cancel",
      title: "لغو (برآورد)",
      value: cancelled,
      format: "number",
      accent: "rose",
    },
    {
      id: "late",
      title: "SLA معوق",
      value: lateCount,
      format: "number",
      hint: "آماده‌سازی معوق",
      accent: "violet",
    },
  ];

  const days = eachDayInRange(filter.datePreset).slice(-14);
  const dailyTrend: SeriesPoint[] = days.map((date) => {
    const dayRows = rows.filter((r) => r.date.startsWith(date));
    const seriesRow = series.find((r) => r.date === date);
    const label =
      seriesRow?.label ??
      new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(`${date}T12:00:00`));
    return {
      label,
      count: dayRows.length || Math.round((seriesRow?.ordersPaid ?? 0) * chFactor * 0.05),
      revenue: dayRows.reduce((s, r) => s + r.amount, 0),
    };
  });

  const statusCounts = new Map<string, number>();
  for (const r of rows) {
    const key =
      r.channel === "online" && r.shipmentStatus
        ? shipLabels[r.shipmentStatus] ?? paymentLabels[r.paymentStatus]
        : paymentLabels[r.paymentStatus];
    statusCounts.set(key, (statusCounts.get(key) ?? 0) + 1);
  }
  const colors = ["#0f766e", "#2563eb", "#d97706", "#7c3aed", "#e11d48", "#64748b"];
  const statusMix: NamedValue[] = [...statusCounts.entries()].map(
    ([name, value], i) => ({
      name,
      value,
      color: colors[i % colors.length],
    }),
  );

  const slaMix: NamedValue[] = [
    {
      name: "به‌موقع / در مسیر",
      value: rows.filter((r) => r.sla === "on_time").length,
      color: "#0f766e",
    },
    {
      name: "تحویل فوری (حضوری)",
      value: rows.filter((r) => r.sla === "instant").length,
      color: "#d97706",
    },
    {
      name: "معوق",
      value: rows.filter((r) => r.sla === "late").length,
      color: "#e11d48",
    },
    {
      name: "در انتظار",
      value: rows.filter((r) => r.sla === "pending").length,
      color: "#f59e0b",
    },
  ].filter((x) => x.value > 0);

  return {
    meta: { id: "orders", title: "سفارشات", kind: "B" },
    filterApplied: filter,
    empty: rows.length === 0,
    kpis,
    dailyTrend,
    statusMix,
    slaMix,
    rows: rows.sort((a, b) => +new Date(b.date) - +new Date(a.date)),
  };
}
