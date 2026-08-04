"use client";

import { useMemo, useState } from "react";
import { LayoutTemplate, Plus } from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { OnlineOnlyBadge } from "@/components/analytics/online-only-badge";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { Panel } from "@/components/ui/panel";
import {
  bannerKindLabels,
  siteBanners,
  type SiteBanner,
} from "@/lib/data/analytics/site-support";
import { formatNumber } from "@/lib/utils/format";

type TabId = "banners" | "order";

const TABS: Array<{ id: TabId; label: string; icon?: typeof LayoutTemplate }> = [
  { id: "banners", label: "اسلایدر / بنر", icon: LayoutTemplate },
  { id: "order", label: "ترتیب نمایش", icon: LayoutTemplate },
];

export function SiteOpsPage() {
  const [tab, setTab] = useState<TabId>("banners");
  const [rows, setRows] = useState<SiteBanner[]>(() => [...siteBanners]);
  const [toast, setToast] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");

  const sorted = useMemo(
    () => [...rows].sort((a, b) => a.sortOrder - b.sortOrder),
    [rows],
  );

  function flash(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · سایت"
        description="مدیریت اسلایدر و بنر فروشگاه آنلاین"
        actions={
          <>
            <OnlineOnlyBadge />
            <HeaderButton href="/analytics/reports/site" variant="secondary">
              گزارش سایت
            </HeaderButton>
          </>
        }
      />

      {toast && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-800">
          {toast}
        </div>
      )}

      <OpsTabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "banners" && (
        <Panel title="محتوای ویترین">
          <div className="mb-3 flex justify-end">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white"
            >
              <Plus className="ml-1.5 size-4" />
              آیتم جدید
            </button>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">عنوان</th>
                  <th className="px-3 py-2 text-right font-medium">نوع</th>
                  <th className="px-3 py-2 text-right font-medium">جایگاه</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sorted.map((b) => (
                  <tr key={b.id}>
                    <td className="px-3 py-2.5 font-medium">{b.title}</td>
                    <td className="px-3 py-2.5 text-xs">
                      {bannerKindLabels[b.kind]}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{b.placement}</td>
                    <td className="px-3 py-2.5 text-xs">
                      {b.active ? "فعال" : "غیرفعال"}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        className="text-xs text-teal-700 underline"
                        onClick={() => {
                          setRows((prev) =>
                            prev.map((x) =>
                              x.id === b.id ? { ...x, active: !x.active } : x,
                            ),
                          );
                          flash(
                            b.active
                              ? `«${b.title}» غیرفعال شد`
                              : `«${b.title}» فعال شد`,
                          );
                        }}
                      >
                        {b.active ? "غیرفعال" : "فعال‌سازی"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "order" && (
        <Panel title="ترتیب نمایش">
          <ul className="space-y-2">
            {sorted.map((b, i) => (
              <li
                key={b.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <span>
                  <span className="ml-2 tabular-nums text-slate-400">
                    {formatNumber(b.sortOrder)}
                  </span>
                  {b.title}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={i === 0}
                    className="rounded border border-slate-200 px-2 py-1 text-xs disabled:opacity-40"
                    onClick={() => {
                      setRows((prev) => {
                        const next = [...prev].sort(
                          (a, c) => a.sortOrder - c.sortOrder,
                        );
                        const t = next[i - 1]!.sortOrder;
                        next[i - 1] = {
                          ...next[i - 1]!,
                          sortOrder: next[i]!.sortOrder,
                        };
                        next[i] = { ...next[i]!, sortOrder: t };
                        return next;
                      });
                      flash("ترتیب به‌روز شد");
                    }}
                  >
                    بالا
                  </button>
                  <button
                    type="button"
                    disabled={i === sorted.length - 1}
                    className="rounded border border-slate-200 px-2 py-1 text-xs disabled:opacity-40"
                    onClick={() => {
                      setRows((prev) => {
                        const next = [...prev].sort(
                          (a, c) => a.sortOrder - c.sortOrder,
                        );
                        const t = next[i + 1]!.sortOrder;
                        next[i + 1] = {
                          ...next[i + 1]!,
                          sortOrder: next[i]!.sortOrder,
                        };
                        next[i] = { ...next[i]!, sortOrder: t };
                        return next;
                      });
                      flash("ترتیب به‌روز شد");
                    }}
                  >
                    پایین
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="بنر / اسلایدر جدید"
      >
        <div className="space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان"
            className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
          <button
            type="button"
            className="h-9 w-full rounded-lg bg-teal-700 text-sm font-medium text-white"
            onClick={() => {
              if (!title.trim()) return;
              setRows((prev) => [
                ...prev,
                {
                  id: `bn-local-${Date.now()}`,
                  title: title.trim(),
                  kind: "banner",
                  placement: "خانه — موقت",
                  active: true,
                  sortOrder: prev.length + 1,
                  clicks: 0,
                  impressions: 0,
                  startsAt: "2026-08-01",
                  endsAt: "2026-09-30",
                },
              ]);
              setTitle("");
              setCreateOpen(false);
              flash("آیتم اضافه شد (دمو)");
            }}
          >
            ذخیره
          </button>
        </div>
      </Modal>
    </div>
  );
}
