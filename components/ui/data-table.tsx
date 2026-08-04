"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  FileDown,
  Search,
  SortAsc,
  SortDesc,
} from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { downloadCsv } from "@/lib/utils/export";
import { cn } from "@/lib/utils/cn";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  /** مقدار خام برای مرتب‌سازی، جستجو و خروجی CSV */
  value?: (row: T) => string | number;
  /** نمایش سلول؛ اگر ندهید از value استفاده می‌شود */
  cell?: (row: T) => ReactNode;
  align?: "start" | "center" | "end";
  sortable?: boolean;
  className?: string;
  /** در موبایل پنهان شود */
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  rows: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  searchPlaceholder?: string;
  /** غیرفعال کردن جستجوی داخلی وقتی صفحه فیلتر خودش را دارد */
  searchable?: boolean;
  pageSize?: number;
  toolbar?: ReactNode;
  exportName?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  footer?: ReactNode;
  dense?: boolean;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  onRowClick,
  searchPlaceholder = "جستجو…",
  searchable = true,
  pageSize = 12,
  toolbar,
  exportName,
  emptyTitle,
  emptyDescription,
  footer,
  dense = false,
}: DataTableProps<T>) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);

  const rawValue = (row: T, column: DataTableColumn<T>) =>
    column.value ? column.value(row) : "";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      columns.some((column) =>
        String(rawValue(row, column)).toLowerCase().includes(q),
      ),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, columns, query]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const column = columns.find((item) => item.key === sortKey);
    if (!column?.value) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const av = column.value!(a);
      const bv = column.value!(b);
      if (typeof av === "number" && typeof bv === "number") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      return sortDir === "asc"
        ? String(av).localeCompare(String(bv), "fa")
        : String(bv).localeCompare(String(av), "fa");
    });
    return copy;
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = sorted.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const toggleSort = (column: DataTableColumn<T>) => {
    if (column.sortable === false || !column.value) return;
    if (sortKey === column.key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(column.key);
      setSortDir("asc");
    }
  };

  const exportCsv = () => {
    downloadCsv(
      exportName ?? "export",
      columns.map((column) => column.header),
      sorted.map((row) => columns.map((column) => rawValue(row, column))),
    );
  };

  return (
    <div className="flex flex-col">
      {(searchable || toolbar || exportName) && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-3 py-2.5">
          {searchable && (
            <label className="relative min-w-0 flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder={searchPlaceholder}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-8 pl-3 text-sm text-slate-700 outline-none focus:border-teal-600"
              />
            </label>
          )}
          {toolbar}
          <div className="ms-auto flex items-center gap-2">
            <span className="text-xs text-slate-500">
              {sorted.length.toLocaleString("fa-IR")} ردیف
            </span>
            {exportName && (
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <FileDown className="size-3.5" />
                خروجی CSV
              </button>
            )}
          </div>
        </div>
      )}

      {paged.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-right text-sm">
            <thead className="sticky top-0 z-10 bg-slate-50 text-xs text-slate-500">
              <tr>
                {columns.map((column) => {
                  const active = sortKey === column.key;
                  const canSort = column.sortable !== false && !!column.value;
                  return (
                    <th
                      key={column.key}
                      onClick={() => toggleSort(column)}
                      className={cn(
                        "px-3 py-2.5 font-medium whitespace-nowrap",
                        column.align === "end" && "text-left",
                        column.align === "center" && "text-center",
                        column.hideOnMobile && "hidden md:table-cell",
                        canSort && "cursor-pointer select-none hover:text-slate-700",
                        column.className,
                      )}
                    >
                      <span className="inline-flex items-center gap-1">
                        {column.header}
                        {canSort &&
                          (active ? (
                            sortDir === "asc" ? (
                              <SortAsc className="size-3" />
                            ) : (
                              <SortDesc className="size-3" />
                            )
                          ) : (
                            <ChevronsUpDown className="size-3 opacity-40" />
                          ))}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={() => onRowClick?.(row)}
                  className={cn(
                    "transition",
                    onRowClick
                      ? "cursor-pointer hover:bg-teal-50/60"
                      : "hover:bg-slate-50/70",
                  )}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        dense ? "px-3 py-1.5" : "px-3 py-2.5",
                        "text-slate-700",
                        column.align === "end" && "text-left",
                        column.align === "center" && "text-center",
                        column.hideOnMobile && "hidden md:table-cell",
                      )}
                    >
                      {column.cell ? column.cell(row) : rawValue(row, column)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            {footer && <tfoot>{footer}</tfoot>}
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3 py-2.5">
          <span className="text-xs text-slate-500">
            صفحه {currentPage.toLocaleString("fa-IR")} از{" "}
            {totalPages.toLocaleString("fa-IR")}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
              aria-label="صفحه قبل"
            >
              <ChevronRight className="size-4" />
            </button>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
              aria-label="صفحه بعد"
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
