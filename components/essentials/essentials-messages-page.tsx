"use client";

import { useMemo, useState } from "react";
import { Mail, MailOpen, Search, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { essentialsMessages } from "@/lib/data/essentials";
import { getLocationName } from "@/lib/data/locations";
import type { EssentialsMessage } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliDateTime,
  formatNumber,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function EssentialsMessagesPage() {
  const { locationId } = useWorkspace();
  const [items, setItems] = useState(essentialsMessages);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [selected, setSelected] = useState<EssentialsMessage | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((message) => {
        if (
          locationId !== "all" &&
          message.locationId &&
          message.locationId !== locationId
        ) {
          return false;
        }
        if (filter !== "all" && message.status !== filter) return false;
        if (!q) return true;
        return (
          message.subject.toLowerCase().includes(q) ||
          message.from.toLowerCase().includes(q) ||
          message.to.toLowerCase().includes(q) ||
          message.body.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => +new Date(b.at) - +new Date(a.at));
  }, [items, locationId, filter, query]);

  const openMessage = (message: EssentialsMessage) => {
    setSelected(message);
    if (message.status === "unread") {
      setItems((prev) =>
        prev.map((item) =>
          item.id === message.id ? { ...item, status: "read" } : item,
        ),
      );
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="پیام‌های داخلی"
        description="پیام‌های ساده بین کاربران شعب، انبار و پشتیبانی"
        actions={
          <HeaderButton onClick={() => setComposeOpen(true)}>
            <Send className="ml-1.5 size-4" />
            پیام جدید
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="کل پیام‌ها"
          value={formatNumber(items.length)}
          icon={Mail}
          accent="teal"
        />
        <StatCard
          title="خوانده‌نشده"
          value={formatNumber(
            items.filter((item) => item.status === "unread").length,
          )}
          icon={Mail}
          accent="amber"
        />
        <StatCard
          title="خوانده‌شده"
          value={formatNumber(
            items.filter((item) => item.status === "read").length,
          )}
          icon={MailOpen}
          accent="blue"
        />
      </div>

      <Panel title="صندوق پیام" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو موضوع، فرستنده، گیرنده..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value as "all" | "unread" | "read")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه</option>
            <option value="unread">خوانده‌نشده</option>
            <option value="read">خوانده‌شده</option>
          </select>
        </div>

        <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-100">
          {filtered.map((message) => (
            <button
              key={message.id}
              type="button"
              onClick={() => openMessage(message)}
              className={cn(
                "flex w-full items-start gap-3 px-3 py-3 text-right hover:bg-slate-50",
                message.status === "unread" && "bg-teal-50/40",
              )}
            >
              <div className="mt-0.5 text-teal-700">
                {message.status === "unread" ? (
                  <Mail className="size-4" />
                ) : (
                  <MailOpen className="size-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className={cn(
                      "text-sm text-slate-800",
                      message.status === "unread" && "font-semibold",
                    )}
                  >
                    {message.subject}
                  </p>
                  <Badge
                    variant={message.status === "unread" ? "info" : "muted"}
                  >
                    {message.status === "unread" ? "جدید" : "خوانده"}
                  </Badge>
                </div>
                <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">
                  {message.body}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  از {message.from} به {message.to}
                  {message.locationId
                    ? ` · ${getLocationName(message.locationId)}`
                    : ""}
                  {" · "}
                  {formatJalaliDateTime(message.at)}
                </p>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="px-3 py-10 text-center text-sm text-slate-500">
              پیامی یافت نشد.
            </p>
          )}
        </div>
      </Panel>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.subject ?? "پیام"}
        className="max-w-lg"
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <p className="text-xs text-slate-500">
              از {selected.from} به {selected.to} ·{" "}
              {formatJalaliDateTime(selected.at)}
            </p>
            <div className="rounded-lg bg-slate-50 px-3 py-3 leading-7 text-slate-700">
              {selected.body}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        title="پیام جدید"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setComposeOpen(false);
            setToast("پیام ارسال شد (دمو)");
            window.setTimeout(() => setToast(null), 1800);
          }}
        >
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">گیرنده</span>
            <input className={field} defaultValue="حسین مرادی" required />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">موضوع</span>
            <input className={field} required />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">متن</span>
            <textarea
              className="min-h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
              required
            />
          </label>
          <div className="flex justify-end gap-2 pt-1">
            <HeaderButton
              type="button"
              variant="secondary"
              onClick={() => setComposeOpen(false)}
            >
              انصراف
            </HeaderButton>
            <HeaderButton type="submit">ارسال</HeaderButton>
          </div>
        </form>
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
