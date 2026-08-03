"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type OpsTabItem<T extends string> = {
  id: T;
  label: string;
  icon?: LucideIcon;
};

export function OpsTabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: Array<OpsTabItem<T>>;
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm",
        className,
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = value === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium transition",
              active
                ? "bg-teal-700 text-white"
                : "text-slate-600 hover:bg-slate-50",
            )}
          >
            {Icon && <Icon className="size-3.5 shrink-0" />}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
