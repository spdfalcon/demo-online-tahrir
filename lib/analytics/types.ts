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

/** Shared KPI card shape for all analytics report builders. */
export type AnalyticsKpi = {
  id: string;
  title: string;
  value: number;
  format: "number" | "money" | "percent";
  hint?: string;
  accent?: "teal" | "blue" | "amber" | "rose" | "slate" | "violet";
};

/** Module kind for filter UX (see ROADMAP-ANALYTICS-REMAINING §۲). */
export type AnalyticsModuleKind = "A" | "B" | "C" | "D";

export type AnalyticsReportMeta = {
  id: string;
  title: string;
  kind: AnalyticsModuleKind;
  /** Type-A modules lock channel to online. */
  onlineOnly?: boolean;
};

/**
 * Contract for upcoming `build_*_payload` builders (wave 1+).
 * Full charts/tables land in later phases; phase 0 guarantees kpis + meta.
 */
export type AnalyticsReportPayloadBase = {
  meta: AnalyticsReportMeta;
  filterApplied: AnalyticsFilterState;
  kpis: AnalyticsKpi[];
  series: SeriesPoint[];
  breakdowns: NamedValue[];
  rows: Array<Record<string, string | number | boolean | null>>;
  empty: boolean;
};

/** @deprecated Prefer `CustomersReportPayload` from `build-customers-report.ts` (phase 1). */
export type CustomersReportPayload = AnalyticsReportPayloadBase & {
  meta: AnalyticsReportMeta & { id: "customers" };
  journey?: AnalyticsKpi[];
  segments?: NamedValue[];
};

export type ClubReportPayload = AnalyticsReportPayloadBase & {
  meta: AnalyticsReportMeta & { id: "club" };
  levels?: NamedValue[];
};

export type WalletReportPayload = AnalyticsReportPayloadBase & {
  meta: AnalyticsReportMeta & { id: "wallet" };
  creditRows?: Array<Record<string, string | number | boolean | null>>;
};
