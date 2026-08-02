import { Badge } from "@/components/ui/badge";
import { channelLabels } from "@/lib/data/channels";
import type { Channel } from "@/lib/types";

export function ChannelBadge({ channel }: { channel: Channel }) {
  return <Badge variant={channel}>{channelLabels[channel]}</Badge>;
}
