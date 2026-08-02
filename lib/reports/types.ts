import type { LucideIcon } from "lucide-react";
import type { Channel, DatePreset, LocationId } from "@/lib/types";

export type ReportContext = {
  locationId: LocationId | "all";
  channel: Channel | "all";
  datePreset: DatePreset;
};

export type ReportColumn = {
  key: string;
  label: string;
  format?: "money" | "number" | "text" | "percent";
};

export type ReportKpi = {
  title: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  accent?: "teal" | "blue" | "amber" | "rose" | "slate";
};

export type ReportChart =
  | {
      type: "bar";
      title: string;
      data: Array<Record<string, string | number>>;
      xKey: string;
      bars: Array<{ key: string; color: string; name: string }>;
    }
  | {
      type: "pie";
      title: string;
      data: Array<{ name: string; value: number; color: string }>;
    }
  | {
      type: "line";
      title: string;
      data: Array<Record<string, string | number>>;
      xKey: string;
      lines: Array<{ key: string; color: string; name: string }>;
    };

export type ReportDefinition = {
  slug: string;
  title: string;
  description: string;
  showChannelFilter?: boolean;
  showLocationFilter?: boolean;
  build: (ctx: ReportContext) => {
    kpis: ReportKpi[];
    columns: ReportColumn[];
    rows: Array<Record<string, string | number>>;
    chart?: ReportChart;
  };
};
