"use client";

import { useMemo, useState } from "react";
import { FileText, StickyNote, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { essentialsDocuments } from "@/lib/data/essentials";
import { getLocationName } from "@/lib/data/locations";
import type { EssentialsDocKind, EssentialsDocument } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliDateTime,
  formatNumber,
} from "@/lib/utils/format";

export function EssentialsDocumentsPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<EssentialsDocKind | "all">("all");
  const [selected, setSelected] = useState<EssentialsDocument | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return essentialsDocuments
      .filter((doc) => {
        if (
          locationId !== "all" &&
          doc.locationId &&
          doc.locationId !== locationId
        ) {
          return false;
        }
        if (kind !== "all" && doc.kind !== kind) return false;
        if (!q) return true;
        return (
          doc.title.toLowerCase().includes(q) ||
          doc.author.toLowerCase().includes(q) ||
          doc.tags.some((tag) => tag.includes(query.trim())) ||
          doc.body.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
  }, [locationId, kind, query]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="اسناد و یادداشت‌ها"
        description="یادداشت‌های عملیاتی و اسناد کوتاه شعب و پشتیبانی"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="کل موارد"
          value={formatNumber(filtered.length)}
          icon={FileText}
          accent="teal"
        />
        <StatCard
          title="اسناد"
          value={formatNumber(
            filtered.filter((item) => item.kind === "document").length,
          )}
          icon={FileText}
          accent="blue"
        />
        <StatCard
          title="یادداشت‌ها"
          value={formatNumber(
            filtered.filter((item) => item.kind === "note").length,
          )}
          icon={StickyNote}
          accent="amber"
        />
      </div>

      <Panel title="فهرست" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو عنوان، برچسب، متن..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={kind}
            onChange={(e) =>
              setKind(e.target.value as EssentialsDocKind | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه انواع</option>
            <option value="document">اسناد</option>
            <option value="note">یادداشت‌ها</option>
          </select>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => setSelected(doc)}
              className="rounded-xl border border-slate-100 p-4 text-right transition hover:border-teal-300 hover:bg-teal-50/30"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-medium text-slate-800">{doc.title}</h3>
                <Badge variant={doc.kind === "document" ? "info" : "warning"}>
                  {doc.kind === "document" ? "سند" : "یادداشت"}
                </Badge>
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                {doc.body}
              </p>
              <div className="mt-3 flex flex-wrap gap-1">
                {doc.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {doc.author}
                {doc.locationId
                  ? ` · ${getLocationName(doc.locationId)}`
                  : ""}
                {" · "}
                {formatJalaliDateTime(doc.updatedAt)}
              </p>
            </button>
          ))}
        </div>
      </Panel>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.title ?? "جزئیات"}
        className="max-w-lg"
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap gap-2">
              <Badge variant={selected.kind === "document" ? "info" : "warning"}>
                {selected.kind === "document" ? "سند" : "یادداشت"}
              </Badge>
              {selected.tags.map((tag) => (
                <Badge key={tag} variant="muted">
                  {tag}
                </Badge>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              {selected.author}
              {selected.locationId
                ? ` · ${getLocationName(selected.locationId)}`
                : ""}
              {" · "}
              {formatJalaliDateTime(selected.updatedAt)}
            </p>
            <div className="whitespace-pre-wrap rounded-lg bg-slate-50 px-3 py-3 leading-7 text-slate-700">
              {selected.body}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
