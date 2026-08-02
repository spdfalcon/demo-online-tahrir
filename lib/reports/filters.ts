import type { Channel, DatePreset, LocationId } from "@/lib/types";
import type { ReportContext } from "@/lib/reports/types";

/** Demo reference day */
const REF = new Date("2026-08-02T23:59:59+03:30");

export function inDatePreset(date: string, preset: DatePreset) {
  const d = new Date(date);
  if (Number.isNaN(+d)) return true;
  if (preset === "today") {
    return d.toISOString().slice(0, 10) === "2026-08-02";
  }
  if (preset === "7d") {
    const start = new Date(REF);
    start.setDate(start.getDate() - 6);
    return d >= start && d <= REF;
  }
  const start = new Date("2026-07-01T00:00:00+03:30");
  return d >= start && d <= REF;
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

export function datePresetLabel(preset: DatePreset) {
  if (preset === "today") return "امروز";
  if (preset === "7d") return "۷ روز اخیر";
  return "ماه جاری";
}

export function withWorkspaceDefaults(ctx: Partial<ReportContext>): ReportContext {
  return {
    locationId: ctx.locationId ?? "all",
    channel: ctx.channel ?? "all",
    datePreset: ctx.datePreset ?? "month",
  };
}
