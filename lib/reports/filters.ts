import type { Channel, DatePreset, LocationId } from "@/lib/types";
import type { ReportContext, ReportDatePreset } from "@/lib/reports/types";

/** Demo reference day */
const REF_END = new Date("2026-08-02T23:59:59+03:30");
const MONTH_START = new Date("2026-07-01T00:00:00+03:30");
const DAY = 86_400_000;

/** بازهٔ هر preset — نسخه‌های prev_* دقیقاً به اندازهٔ خودشان عقب‌تر می‌روند */
function rangeOf(preset: ReportDatePreset) {
  if (preset === "today" || preset === "prev_today") {
    const end = new Date(REF_END);
    const start = new Date("2026-08-02T00:00:00+03:30");
    if (preset === "prev_today") {
      return { from: new Date(+start - DAY), to: new Date(+end - DAY) };
    }
    return { from: start, to: end };
  }

  if (preset === "7d" || preset === "prev_7d") {
    const end = new Date(REF_END);
    const start = new Date(REF_END);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    if (preset === "prev_7d") {
      return { from: new Date(+start - 7 * DAY), to: new Date(+end - 7 * DAY) };
    }
    return { from: start, to: end };
  }

  const length = +REF_END - +MONTH_START;
  if (preset === "prev_month") {
    return {
      from: new Date(+MONTH_START - length),
      to: new Date(+MONTH_START - 1),
    };
  }
  return { from: MONTH_START, to: REF_END };
}

export function inDatePreset(date: string, preset: ReportDatePreset) {
  const value = new Date(date);
  if (Number.isNaN(+value)) return true;
  const { from, to } = rangeOf(preset);
  return value >= from && value <= to;
}

export function matchLocation(
  locationId: LocationId | undefined,
  filter: LocationId | "all",
) {
  if (filter === "all" || !locationId) return true;
  return locationId === filter;
}

export function matchChannel(
  channel: Channel | undefined,
  filter: Channel | "all",
) {
  if (filter === "all" || !channel) return true;
  return channel === filter;
}

export function datePresetLabel(preset: ReportDatePreset) {
  if (preset === "today") return "امروز";
  if (preset === "7d") return "۷ روز اخیر";
  if (preset === "month") return "ماه جاری";
  if (preset === "prev_today") return "دیروز";
  if (preset === "prev_7d") return "۷ روز قبل‌تر";
  return "دورهٔ قبل";
}

export function comparisonLabel(preset: DatePreset) {
  if (preset === "today") return "نسبت به دیروز";
  if (preset === "7d") return "نسبت به ۷ روز قبل‌تر";
  return "نسبت به دورهٔ قبل";
}

export function withWorkspaceDefaults(ctx: Partial<ReportContext>): ReportContext {
  return {
    locationId: ctx.locationId ?? "all",
    channel: ctx.channel ?? "all",
    datePreset: ctx.datePreset ?? "month",
  };
}
