"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Channel, DatePreset, LocationId } from "@/lib/types";

type WorkspaceState = {
  locationId: LocationId | "all";
  channel: Channel | "all";
  datePreset: DatePreset;
  setLocationId: (value: LocationId | "all") => void;
  setChannel: (value: Channel | "all") => void;
  setDatePreset: (value: DatePreset) => void;
};

const WorkspaceContext = createContext<WorkspaceState | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [locationId, setLocationId] = useState<LocationId | "all">("all");
  const [channel, setChannel] = useState<Channel | "all">("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("month");

  const value = useMemo(
    () => ({
      locationId,
      channel,
      datePreset,
      setLocationId,
      setChannel,
      setDatePreset,
    }),
    [locationId, channel, datePreset],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return ctx;
}
