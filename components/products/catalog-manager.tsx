"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { formatNumber } from "@/lib/utils/format";
import { Package, Layers3 } from "lucide-react";

export type CatalogColumn<T> = {
  key: string;
  label: string;
  render: (row: T) => React.ReactNode;
};

type CatalogRow = {
  id: string;
  name: string;
  status?: string;
};

export function CatalogManager<T extends CatalogRow>({
  title,
  description,
  rows,
  columns,
  searchKeys,
  createLabel = "افزودن",
}: {
  title: string;
  description: string;
  rows: T[];
  columns: CatalogColumn<T>[];
  searchKeys: Array<keyof T & string>;
  createLabel?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      searchKeys.some((key) =>
        String(row[key] ?? "")
          .toLowerCase()
          .includes(q),
      ),
    );
  }, [rows, query, searchKeys]);

  const activeCount = rows.filter((row) => row.status !== "inactive").length;

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            <HeaderButton href="/products" variant="secondary">
              بازگشت به کالاها
            </HeaderButton>
            <HeaderButton onClick={() => setOpen(true)}>
              <Plus className="ml-1.5 size-4" />
              {createLabel}
            </HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard
          title="تعداد کل"
          value={formatNumber(rows.length)}
          icon={Layers3}
          accent="teal"
        />
        <StatCard
          title="فعال"
          value={formatNumber(activeCount)}
          icon={Package}
          accent="blue"
        />
      </div>

      <Panel title={title} bodyClassName="space-y-4">
        <label className="relative block max-w-md">
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
          />
        </label>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className="px-3 py-2.5 text-right font-medium"
                  >
                    {column.label}
                  </th>
                ))}
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80">
                  {columns.map((column) => (
                    <td key={column.key} className="px-3 py-2.5 text-slate-700">
                      {column.render(row)}
                    </td>
                  ))}
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={row.status === "inactive" ? "muted" : "success"}
                    >
                      {row.status === "inactive" ? "غیرفعال" : "فعال"}
                    </Badge>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    موردی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal open={open} onClose={() => setOpen(false)} title={createLabel}>
        <div className="space-y-3">
          <label className="block space-y-1 text-sm">
            <span className="text-slate-600">نام</span>
            <input
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 px-3 outline-none focus:border-teal-600"
              placeholder="نام جدید"
            />
          </label>
          <div className="flex justify-end gap-2">
            <HeaderButton variant="secondary" onClick={() => setOpen(false)}>
              انصراف
            </HeaderButton>
            <HeaderButton
              onClick={() => {
                setOpen(false);
                setDraftName("");
                setToast("با موفقیت ثبت شد (نمایش دمو)");
                window.setTimeout(() => setToast(null), 2000);
              }}
            >
              ذخیره
            </HeaderButton>
          </div>
        </div>
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
