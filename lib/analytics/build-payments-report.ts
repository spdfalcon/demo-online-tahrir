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
  paymentMethodColors,
  paymentMethodLabels,
  paymentStatusColors,
  paymentStatusLabels,
  paymentTransactions,
  type PaymentMethod,
  type PaymentStatus,
  type PaymentTx,
} from "@/lib/data/analytics/payments-coupons";
import { matchChannel, matchLocation } from "@/lib/reports/filters";
import { getLocationName } from "@/lib/data/locations";
import type { Channel } from "@/lib/types";

export type PaymentsReportPayload = {
  meta: { id: "payments"; title: string; kind: "B" };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  dailyTrend: SeriesPoint[];
  statusMix: NamedValue[];
  methodMix: NamedValue[];
  channelMix: NamedValue[];
  /** Successful cash/card POS rows — dedicated instore section */
  instorePosRows: PaymentTx[];
  instoreByLocation: SeriesPoint[];
  rows: PaymentTx[];
};

function filterPayments(filter: AnalyticsFilterState): PaymentTx[] {
  return paymentTransactions.filter((tx) => {
    if (!inAnalyticsRange(tx.date, filter.datePreset)) return false;
    if (!matchLocation(tx.locationId, filter.locationId)) return false;
    if (!matchChannel(tx.channel, filter.channel)) return false;
    return true;
  });
}

export function buildPaymentsAnalyticsPayload(
  filter: AnalyticsFilterState,
): PaymentsReportPayload {
  const rows = filterPayments(filter).sort(
    (a, b) => +new Date(b.date) - +new Date(a.date),
  );

  const success = rows.filter((r) => r.status === "success");
  const failed = rows.filter((r) => r.status === "failed");
  const pending = rows.filter((r) => r.status === "pending");

  const successAmount = success.reduce((s, r) => s + r.amount, 0);
  const failedAmount = failed.reduce((s, r) => s + r.amount, 0);

  const kpis: AnalyticsKpi[] = [
    {
      id: "success-amt",
      title: "مبلغ موفق",
      value: successAmount,
      format: "money",
      hint: `بازه ${analyticsPresetLabel(filter.datePreset)}`,
      accent: "teal",
    },
    {
      id: "success-cnt",
      title: "تعداد موفق",
      value: success.length,
      format: "number",
      accent: "blue",
    },
    {
      id: "failed",
      title: "ناموفق",
      value: failed.length,
      format: "number",
      hint: failedAmount > 0 ? `${failedAmount.toLocaleString("fa-IR")} تومان` : undefined,
      accent: "rose",
    },
    {
      id: "pending",
      title: "در انتظار",
      value: pending.length,
      format: "number",
      accent: "amber",
    },
  ];

  const days = eachDayInRange(filter.datePreset).slice(-14);
  const dailyTrend: SeriesPoint[] = days.map((date) => {
    const day = rows.filter((r) => r.date.startsWith(date));
    const label = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(`${date}T12:00:00`));
    return {
      label,
      success: day
        .filter((r) => r.status === "success")
        .reduce((s, r) => s + r.amount, 0),
      failed: day
        .filter((r) => r.status === "failed")
        .reduce((s, r) => s + r.amount, 0),
    };
  });

  const statusMix: NamedValue[] = (
    ["success", "failed", "pending"] as PaymentStatus[]
  ).map((st) => ({
    name: paymentStatusLabels[st],
    value: rows.filter((r) => r.status === st).length,
    color: paymentStatusColors[st],
  }));

  const methodTotals: Partial<Record<PaymentMethod, number>> = {};
  for (const r of success) {
    methodTotals[r.method] = (methodTotals[r.method] ?? 0) + r.amount;
  }
  const methodMix: NamedValue[] = (
    Object.keys(methodTotals) as PaymentMethod[]
  ).map((m) => ({
    name: paymentMethodLabels[m],
    value: methodTotals[m] ?? 0,
    color: paymentMethodColors[m],
  }));

  const channelLabels: Record<Channel, string> = {
    online: "آنلاین",
    instore: "حضوری (صندوق)",
    wholesale: "عمده",
  };
  const channelColors: Record<Channel, string> = {
    online: "#0f766e",
    instore: "#d97706",
    wholesale: "#7c3aed",
  };
  const channelTotals: Partial<Record<Channel, number>> = {};
  for (const r of success) {
    channelTotals[r.channel] = (channelTotals[r.channel] ?? 0) + r.amount;
  }
  const channelMix: NamedValue[] = (Object.keys(channelTotals) as Channel[]).map(
    (ch) => ({
      name: channelLabels[ch],
      value: channelTotals[ch] ?? 0,
      color: channelColors[ch],
    }),
  );

  const instorePosRows = rows.filter(
    (r) =>
      r.channel === "instore" &&
      (r.method === "cash" || r.method === "card") &&
      Boolean(r.posSessionId),
  );

  const locAmt = new Map<string, number>();
  for (const r of instorePosRows.filter((x) => x.status === "success")) {
    const name = getLocationName(r.locationId);
    locAmt.set(name, (locAmt.get(name) ?? 0) + r.amount);
  }
  const instoreByLocation: SeriesPoint[] = [...locAmt.entries()].map(
    ([name, value]) => ({ name, value }),
  );

  return {
    meta: { id: "payments", title: "پرداخت‌ها", kind: "B" },
    filterApplied: filter,
    empty: rows.length === 0,
    kpis,
    dailyTrend,
    statusMix,
    methodMix,
    channelMix,
    instorePosRows,
    instoreByLocation,
    rows,
  };
}
