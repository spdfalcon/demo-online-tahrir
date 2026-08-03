import type { Channel } from "@/lib/types";
import { dailySalesMap } from "@/lib/data/analytics/sales-series";

/** Daily net sales targets (toman) — inspired by shoniz DAILY_SALES_TARGET */
export const DAILY_NET_TARGET = 52_000_000;

export const CHANNEL_DAILY_TARGETS: Record<Channel, number> = {
  online: 20_000_000,
  instore: 22_000_000,
  wholesale: 10_000_000,
};

export type TargetGauge = {
  key: string;
  label: string;
  actual: number;
  target: number;
  percent: number;
  color: string;
};

const GAUGE_COLORS = ["#0f766e", "#2563eb", "#059669", "#d97706", "#7c3aed", "#e11d48"];

/** Build gauges for recent days that have a defined target month */
export function buildTargetGauges(endIso = "2026-08-02", days = 6): TargetGauge[] {
  const end = new Date(`${endIso}T12:00:00`);
  const gauges: TargetGauge[] = [];

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(end);
    d.setDate(end.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const row = dailySalesMap[iso];
    const actual = row?.net ?? 0;
    const percent = Math.min(999, Math.round((actual / DAILY_NET_TARGET) * 100));
    const label = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      weekday: "short",
      month: "2-digit",
      day: "2-digit",
    }).format(d);

    gauges.push({
      key: iso,
      label,
      actual,
      target: DAILY_NET_TARGET,
      percent,
      color: GAUGE_COLORS[(days - 1 - i) % GAUGE_COLORS.length],
    });
  }

  return gauges;
}

export function buildChannelTargetGauges(endIso = "2026-08-02"): TargetGauge[] {
  const row = dailySalesMap[endIso];
  if (!row) return [];

  const colors: Record<Channel, string> = {
    online: "#2563eb",
    instore: "#059669",
    wholesale: "#d97706",
  };
  const labels: Record<Channel, string> = {
    online: "آنلاین امروز",
    instore: "حضوری امروز",
    wholesale: "عمده امروز",
  };

  return (Object.keys(CHANNEL_DAILY_TARGETS) as Channel[]).map((channel) => {
    const actual = row[channel];
    const target = CHANNEL_DAILY_TARGETS[channel];
    return {
      key: channel,
      label: labels[channel],
      actual,
      target,
      percent: Math.min(999, Math.round((actual / target) * 100)),
      color: colors[channel],
    };
  });
}
