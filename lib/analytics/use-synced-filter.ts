"use client";

import { useEffect, useState } from "react";
import type { AnalyticsDatePreset, AnalyticsFilterState } from "@/lib/analytics/types";
import type { Channel, DatePreset } from "@/lib/types";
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

export type SyncedFilterOptions = {
  /** Force channel for type-A (online-only) pages; skips workspace channel sync. */
  lockChannel?: Channel;
  initial?: Partial<AnalyticsFilterState>;
};

/** Keeps analytics page filters in sync with the global header switcher (both ways). */
export function useSyncedAnalyticsFilter(options?: SyncedFilterOptions) {
  const workspace = useWorkspace();
  const lockChannel = options?.lockChannel;
  const [filter, setFilter] = useState<AnalyticsFilterState>({
    datePreset: workspaceToAnalyticsPreset(workspace.datePreset),
    dateBasis: "payment",
    locationId: workspace.locationId,
    channel: lockChannel ?? workspace.channel,
    ...options?.initial,
    ...(lockChannel ? { channel: lockChannel } : {}),
  });

  useEffect(() => {
    setFilter((prev) => {
      const nextPreset = workspaceToAnalyticsPreset(workspace.datePreset);
      const nextChannel = lockChannel ?? workspace.channel;
      if (
        prev.locationId === workspace.locationId &&
        prev.channel === nextChannel &&
        prev.datePreset === nextPreset
      ) {
        return prev;
      }
      return {
        ...prev,
        locationId: workspace.locationId,
        channel: nextChannel,
        datePreset: nextPreset,
      };
    });
  }, [
    workspace.locationId,
    workspace.channel,
    workspace.datePreset,
    lockChannel,
  ]);

  const onFilterChange = (next: AnalyticsFilterState) => {
    const resolved = lockChannel ? { ...next, channel: lockChannel } : next;
    setFilter(resolved);
    if (resolved.locationId !== workspace.locationId) {
      workspace.setLocationId(resolved.locationId);
    }
    if (!lockChannel && resolved.channel !== workspace.channel) {
      workspace.setChannel(resolved.channel);
    }
    const mapped = analyticsPresetToWorkspace(resolved.datePreset);
    if (mapped !== workspace.datePreset) {
      workspace.setDatePreset(mapped);
    }
  };

  return { filter, setFilter, onFilterChange, workspace, lockChannel };
}
