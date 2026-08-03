import type { AnalyticsDatePreset } from "@/lib/analytics/types";

/** Demo reference day — aligned with rest of static dataset */
export const ANALYTICS_REF = new Date("2026-08-02T23:59:59+03:30");
export const ANALYTICS_REF_ISO = "2026-08-02";

export function analyticsPresetLabel(preset: AnalyticsDatePreset) {
  const labels: Record<AnalyticsDatePreset, string> = {
    today: "امروز",
    "7d": "۷ روز",
    "30d": "۳۰ روز",
    "90d": "۹۰ روز",
    "365d": "۳۶۵ روز",
    ytd: "از ابتدای سال",
  };
  return labels[preset];
}

export function getAnalyticsRange(preset: AnalyticsDatePreset): {
  start: Date;
  end: Date;
} {
  const end = new Date(ANALYTICS_REF);
  const start = new Date(ANALYTICS_REF);

  if (preset === "today") {
    start.setHours(0, 0, 0, 0);
    return { start, end };
  }
  if (preset === "7d") {
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    return { start, end };
  }
  if (preset === "30d") {
    start.setDate(start.getDate() - 29);
    start.setHours(0, 0, 0, 0);
    return { start, end };
  }
  if (preset === "90d") {
    start.setDate(start.getDate() - 89);
    start.setHours(0, 0, 0, 0);
    return { start, end };
  }
  if (preset === "365d") {
    start.setDate(start.getDate() - 364);
    start.setHours(0, 0, 0, 0);
    return { start, end };
  }
  // ytd — Jalali year roughly starts ~Mar 21; for demo use 2026-03-21
  return {
    start: new Date("2026-03-21T00:00:00+03:30"),
    end,
  };
}

export function inAnalyticsRange(date: string, preset: AnalyticsDatePreset) {
  const d = new Date(date);
  if (Number.isNaN(+d)) return true;
  const { start, end } = getAnalyticsRange(preset);
  return d >= start && d <= end;
}

export function eachDayInRange(preset: AnalyticsDatePreset): string[] {
  const { start, end } = getAnalyticsRange(preset);
  const days: string[] = [];
  const cursor = new Date(start);
  cursor.setHours(12, 0, 0, 0);
  const endTime = end.getTime();
  while (cursor.getTime() <= endTime) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}
