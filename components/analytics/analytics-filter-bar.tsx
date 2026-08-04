"use client";

import { OnlineOnlyBadge } from "@/components/analytics/online-only-badge";
import { channelLabels } from "@/lib/data/channels";
import { locations } from "@/lib/data/locations";
import type {
  AnalyticsDatePreset,
  AnalyticsFilterState,
  DateBasis,
} from "@/lib/analytics/types";
import type { Channel, LocationId } from "@/lib/types";
import { Panel } from "@/components/ui/panel";

const DATE_OPTIONS: Array<{ value: AnalyticsDatePreset; label: string }> = [
  { value: "today", label: "امروز" },
  { value: "7d", label: "۷ روز" },
  { value: "30d", label: "۳۰ روز" },
  { value: "90d", label: "۹۰ روز" },
  { value: "365d", label: "۳۶۵ روز" },
  { value: "ytd", label: "از ابتدای سال" },
];

export function AnalyticsFilterBar({
  value,
  onChange,
  title = "فیلتر گزارش",
  description = "بازه، مبنای تاریخ، شعبه و کانال روی تمام KPI و نمودارها اثر می‌گذارد",
  showDateBasis = true,
  showLocation = true,
  /** Lock channel select (type-A online-only modules). */
  lockChannel,
  hideChannel = false,
}: {
  value: AnalyticsFilterState;
  onChange: (next: AnalyticsFilterState) => void;
  title?: string;
  description?: string;
  showDateBasis?: boolean;
  showLocation?: boolean;
  lockChannel?: Channel;
  hideChannel?: boolean;
}) {
  const selectClass =
    "h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700";
  const channelLocked = Boolean(lockChannel);

  return (
    <Panel title={title} description={description} bodyClassName="flex flex-wrap items-center gap-2">
      {channelLocked && <OnlineOnlyBadge />}

      <select
        className={selectClass}
        value={value.datePreset}
        onChange={(e) =>
          onChange({ ...value, datePreset: e.target.value as AnalyticsDatePreset })
        }
      >
        {DATE_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {showDateBasis && (
        <select
          className={selectClass}
          value={value.dateBasis}
          onChange={(e) =>
            onChange({ ...value, dateBasis: e.target.value as DateBasis })
          }
        >
          <option value="payment">مبنا: تاریخ پرداخت</option>
          <option value="order">مبنا: تاریخ ثبت سفارش</option>
        </select>
      )}

      {showLocation && (
        <select
          className={selectClass}
          value={value.locationId}
          onChange={(e) =>
            onChange({
              ...value,
              locationId: e.target.value as LocationId | "all",
            })
          }
        >
          <option value="all">همه شعب</option>
          {locations
            .filter((l) => l.id !== "LOC-WH")
            .map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
        </select>
      )}

      {!hideChannel && (
        <select
          className={selectClass}
          value={channelLocked ? lockChannel! : value.channel}
          disabled={channelLocked}
          title={
            channelLocked
              ? "این گزارش فقط برای فروشگاه آنلاین است"
              : undefined
          }
          onChange={(e) => {
            if (channelLocked) return;
            onChange({
              ...value,
              channel: e.target.value as Channel | "all",
            });
          }}
        >
          {channelLocked ? (
            <option value={lockChannel}>{channelLabels[lockChannel!]}</option>
          ) : (
            <>
              <option value="all">همه کانال‌ها</option>
              {(Object.keys(channelLabels) as Channel[]).map((channel) => (
                <option key={channel} value={channel}>
                  {channelLabels[channel]}
                </option>
              ))}
            </>
          )}
        </select>
      )}
    </Panel>
  );
}
