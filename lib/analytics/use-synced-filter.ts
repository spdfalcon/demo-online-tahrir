"use client";

import { useEffect, useState } from "react";
import type { AnalyticsDatePreset, AnalyticsFilterState } from "@/lib/analytics/types";
import type { DatePreset } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";

export function workspaceToAnalyticsPreset(
  preset: DatePreset,
): AnalyticsDatePreset {
  if (preset === "today") return "today";
  if (preset === "7d") return "7d";
  return "30d";
}

export function analyticsPresetToWorkspace(
  preset: AnalyticsDatePreset,
): DatePreset {
  if (preset === "today") return "today";
  if (preset === "7d") return "7d";
  return "month";
}

/** Keeps analytics page filters in sync with the global header switcher (both ways). */
export function useSyncedAnalyticsFilter(
  initial?: Partial<AnalyticsFilterState>,
) {
  const workspace = useWorkspace();
  const [filter, setFilter] = useState<AnalyticsFilterState>({
    datePreset: workspaceToAnalyticsPreset(workspace.datePreset),
    dateBasis: "payment",
    locationId: workspace.locationId,
    channel: workspace.channel,
    ...initial,
  });

  useEffect(() => {
    setFilter((prev) => {
      const nextPreset = workspaceToAnalyticsPreset(workspace.datePreset);
      if (
        prev.locationId === workspace.locationId &&
        prev.channel === workspace.channel &&
        prev.datePreset === nextPreset
      ) {
        return prev;
      }
      return {
        ...prev,
        locationId: workspace.locationId,
        channel: workspace.channel,
        datePreset: nextPreset,
      };
    });
  }, [workspace.locationId, workspace.channel, workspace.datePreset]);

  const onFilterChange = (next: AnalyticsFilterState) => {
    setFilter(next);
    if (next.locationId !== workspace.locationId) {
      workspace.setLocationId(next.locationId);
    }
    if (next.channel !== workspace.channel) {
      workspace.setChannel(next.channel);
    }
    const mapped = analyticsPresetToWorkspace(next.datePreset);
    if (mapped !== workspace.datePreset) {
      workspace.setDatePreset(mapped);
    }
  };

  return { filter, setFilter, onFilterChange, workspace };
}
