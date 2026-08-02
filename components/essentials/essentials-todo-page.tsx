"use client";

import { useMemo, useState } from "react";
import { Bell, CheckCircle2, Circle, Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  essentialsTodoPriorityLabels,
  essentialsTodoStatusLabels,
  essentialsTodos,
} from "@/lib/data/essentials";
import { getLocationName } from "@/lib/data/locations";
import type { EssentialsTodo, EssentialsTodoPriority, EssentialsTodoStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliDateTime,
  formatNumber,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const priorityVariant: Record<
  EssentialsTodoPriority,
  "muted" | "warning" | "danger"
> = {
  low: "muted",
  medium: "warning",
  high: "danger",
};

export function EssentialsTodoPage() {
  const { locationId } = useWorkspace();
  const [items, setItems] = useState(essentialsTodos);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<EssentialsTodoStatus | "all">("open");
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (
          locationId !== "all" &&
          item.locationId &&
          item.locationId !== locationId
        ) {
          return false;
        }
        if (status !== "all" && item.status !== status) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.assignee.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => +new Date(a.dueAt) - +new Date(b.dueAt));
  }, [items, locationId, status, query]);

  const toggle = (todo: EssentialsTodo) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === todo.id
          ? {
              ...item,
              status: item.status === "open" ? "done" : "open",
            }
          : item,
      ),
    );
    setToast(
      todo.status === "open"
        ? "کار انجام‌شده علامت خورد (دمو)"
        : "کار دوباره باز شد (دمو)",
    );
    window.setTimeout(() => setToast(null), 1800);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Todo و یادآورها"
        description="کارهای عملیاتی شعب، موجودی مهر و پیگیری سفارش‌های عمده"
        actions={
          <HeaderButton
            onClick={() => {
              setToast("یادآور جدید ثبت شد (دمو)");
              window.setTimeout(() => setToast(null), 1800);
            }}
          >
            <Plus className="ml-1.5 size-4" />
            افزودن کار
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="باز"
          value={formatNumber(items.filter((i) => i.status === "open").length)}
          icon={Circle}
          accent="teal"
        />
        <StatCard
          title="انجام‌شده"
          value={formatNumber(items.filter((i) => i.status === "done").length)}
          icon={CheckCircle2}
          accent="blue"
        />
        <StatCard
          title="با یادآور"
          value={formatNumber(items.filter((i) => i.reminder).length)}
          icon={Bell}
          accent="amber"
        />
      </div>

      <Panel title="فهرست کارها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو عنوان، مسئول..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as EssentialsTodoStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه</option>
            {(
              Object.keys(essentialsTodoStatusLabels) as EssentialsTodoStatus[]
            ).map((key) => (
              <option key={key} value={key}>
                {essentialsTodoStatusLabels[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={cn(
                "flex items-start gap-3 rounded-xl border border-slate-100 px-3 py-3",
                item.status === "done" && "bg-slate-50/80",
              )}
            >
              <button
                type="button"
                onClick={() => toggle(item)}
                className="mt-0.5 text-teal-700"
                aria-label="تغییر وضعیت"
              >
                {item.status === "done" ? (
                  <CheckCircle2 className="size-5" />
                ) : (
                  <Circle className="size-5" />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p
                      className={cn(
                        "font-medium text-slate-800",
                        item.status === "done" && "text-slate-500 line-through",
                      )}
                    >
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="mt-0.5 text-sm text-slate-500">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant={priorityVariant[item.priority]}>
                      {essentialsTodoPriorityLabels[item.priority]}
                    </Badge>
                    {item.reminder && (
                      <Badge variant="info">یادآور</Badge>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {item.assignee}
                  {item.locationId
                    ? ` · ${getLocationName(item.locationId)}`
                    : ""}
                  {" · "}
                  {formatJalaliDateTime(item.dueAt)}
                </p>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-500">
              کاری با این فیلتر یافت نشد.
            </p>
          )}
        </div>
      </Panel>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
