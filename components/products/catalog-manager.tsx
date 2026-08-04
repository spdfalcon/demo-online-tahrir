"use client";

import { useMemo, useState } from "react";
import {
  FileSpreadsheet,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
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
  rows: initialRows,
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
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"closed" | "create" | "edit">("closed");
  const [draftName, setDraftName] = useState("");
  const [editing, setEditing] = useState<T | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<T | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  };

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

  const openCreate = () => {
    setDraftName("");
    setEditing(null);
    setMode("create");
  };

  const openEdit = (row: T) => {
    setDraftName(row.name);
    setEditing(row);
    setMode("edit");
  };

  const save = () => {
    if (!draftName.trim()) {
      showToast("نام الزامی است");
      return;
    }
    if (mode === "create") {
      const newRow = {
        id: `cat-${Date.now()}`,
        name: draftName.trim(),
        status: "active",
      } as T;
      setRows((prev) => [newRow, ...prev]);
      showToast("با موفقیت ثبت شد");
    } else if (editing) {
      setRows((prev) =>
        prev.map((item) =>
          item.id === editing.id ? { ...item, name: draftName.trim() } : item,
        ),
      );
      showToast("تغییرات ذخیره شد");
    }
    setMode("closed");
    setEditing(null);
    setDraftName("");
  };

  const deleteRow = (row: T) => {
    setRows((prev) => prev.filter((item) => item.id !== row.id));
    setConfirmDelete(null);
    showToast("حذف شد");
  };

  const toggleStatus = (row: T) => {
    setRows((prev) =>
      prev.map((item) =>
        item.id === row.id
          ? {
              ...item,
              status: item.status === "inactive" ? "active" : "inactive",
            }
          : item,
      ),
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            <HeaderButton
              variant="secondary"
              onClick={() => showToast("خروجی CSV آماده شد (دمو)")}
            >
              <FileText className="ml-1.5 size-4" />
              CSV
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() => showToast("خروجی Excel آماده شد (دمو)")}
            >
              <FileSpreadsheet className="ml-1.5 size-4" />
              Excel
            </HeaderButton>
            <HeaderButton href="/products" variant="secondary">
              بازگشت به کالاها
            </HeaderButton>
            <HeaderButton onClick={openCreate}>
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
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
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
                    <button type="button" onClick={() => toggleStatus(row)}>
                      <Badge
                        variant={
                          row.status === "inactive" ? "muted" : "success"
                        }
                      >
                        {row.status === "inactive" ? "غیرفعال" : "فعال"}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                      >
                        <Pencil className="size-3.5" />
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(row)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="size-3.5" />
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length + 2}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    موردی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          نمایش {formatNumber(filtered.length)} از {formatNumber(rows.length)}
        </p>
      </Panel>

      <Modal
        open={mode !== "closed"}
        onClose={() => setMode("closed")}
        title={mode === "edit" ? "ویرایش" : createLabel}
      >
        <div className="space-y-3">
          <label className="block space-y-1 text-sm">
            <span className="text-slate-600">نام</span>
            <input
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 px-3 outline-none focus:border-teal-600"
              placeholder="نام"
            />
          </label>
          <div className="flex justify-end gap-2">
            <HeaderButton variant="secondary" onClick={() => setMode("closed")}>
              انصراف
            </HeaderButton>
            <HeaderButton onClick={save}>ذخیره</HeaderButton>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="تأیید حذف"
      >
        {confirmDelete && (
          <div className="space-y-4 text-sm">
            <p className="text-slate-700">
              آیا از حذف «{confirmDelete.name}» مطمئن هستید؟
            </p>
            <div className="flex justify-end gap-2">
              <HeaderButton
                variant="secondary"
                onClick={() => setConfirmDelete(null)}
              >
                انصراف
              </HeaderButton>
              <HeaderButton onClick={() => deleteRow(confirmDelete)}>
                حذف
              </HeaderButton>
            </div>
          </div>
        )}
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
