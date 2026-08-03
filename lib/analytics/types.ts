import type { Channel, LocationId } from "@/lib/types";

export type AnalyticsDatePreset =
  | "today"
  | "7d"
  | "30d"
  | "90d"
  | "365d"
  | "ytd";

export type DateBasis = "payment" | "order";

export type AnalyticsFilterState = {
  datePreset: AnalyticsDatePreset;
  dateBasis: DateBasis;
  locationId: LocationId | "all";
  channel: Channel | "all";
};

export type NamedValue = {
  name: string;
  value: number;
  color?: string;
};

export type SeriesPoint = Record<string, string | number>;
