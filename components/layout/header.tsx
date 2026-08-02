"use client";

import { Menu, Store } from "lucide-react";
import { locations } from "@/lib/data/locations";
import { channelLabels } from "@/lib/data/channels";
import { useWorkspace } from "@/lib/workspace/context";
import type { Channel, DatePreset, LocationId } from "@/lib/types";
import { formatJalali } from "@/lib/utils/format";
import { DEMO_TODAY } from "@/lib/data/home";

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const {
    locationId,
    channel,
    datePreset,
    setLocationId,
    setChannel,
    setDatePreset,
  } = useWorkspace();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4 lg:px-6">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 lg:hidden"
          aria-label="باز کردن منو"
        >
          <Menu className="size-5" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Store className="size-4 shrink-0 text-teal-700" />
            <span className="truncate">داشبورد عملیاتی</span>
          </div>
          <p className="truncate text-xs text-slate-500">
            امروز: {formatJalali(DEMO_TODAY)} · کاربر: مدیر سیستم
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          <select
            value={locationId}
            onChange={(e) =>
              setLocationId(e.target.value as LocationId | "all")
            }
            className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 sm:min-w-40 sm:flex-none"
          >
            <option value="all">همه محل‌ها</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>

          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as Channel | "all")}
            className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 sm:min-w-32 sm:flex-none"
          >
            <option value="all">همه کانال‌ها</option>
            {(Object.keys(channelLabels) as Channel[]).map((key) => (
              <option key={key} value={key}>
                {channelLabels[key]}
              </option>
            ))}
          </select>

          <div className="inline-flex w-full rounded-lg border border-slate-200 p-0.5 sm:w-auto">
            {(
              [
                ["today", "امروز"],
                ["7d", "۷ روز"],
                ["month", "این ماه"],
              ] as [DatePreset, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setDatePreset(value)}
                className={
                  datePreset === value
                    ? "flex-1 rounded-md bg-teal-700 px-2.5 py-1.5 text-xs font-medium text-white sm:flex-none"
                    : "flex-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 sm:flex-none"
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
