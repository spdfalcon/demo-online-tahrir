import type { Channel } from "@/lib/types";

export const channelLabels: Record<Channel, string> = {
  online: "آنلاین",
  instore: "حضوری",
  wholesale: "عمده",
};

export const channelColors: Record<Channel, string> = {
  online: "#2563eb",
  instore: "#059669",
  wholesale: "#d97706",
};
