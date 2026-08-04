"use client";

import { useMemo } from "react";
import { FileDown, Printer, TrendingDown, TrendingUp } from "lucide-react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { ReportChartPanel } from "@/components/reports/report-chart";
import { channelLabels } from "@/lib/data/channels";
import { locations } from "@/lib/data/locations";
import { comparisonLabel, datePresetLabel } from "@/lib/reports/filters";
import type { ReportChart, ReportColumn, ReportKpi } from "@/lib/reports/types";
import type { Channel, DatePreset, LocationId } from "@/lib/types";
import { downloadCsv } from "@/lib/utils/export";
import { formatMoney, formatNumber, formatPercent } from "@/lib/utils/format";
import { useWorkspace } from "@/lib/workspace/context";
import { cn } from "@/lib/utils/cn";

type Row = Record<string, string | number>;

function formatCell(value: string | number, format?: ReportColumn["format"]) {
  if (format === "money") return formatMoney(Number(value), false);
  if (format === "number") return formatNumber(Number(value));
  if (format === "percent") return formatPercent(Number(value));
  return String(value);
}

function sumColumn(rows: Row[], key: string) {
  return rows.reduce((sum, row) => {
    const value = Number(row[key]);
    return sum + (Number.isFinite(value) ? value : 0);
  }, 0);
}

export function ReportShell({
  title,
  description,
  showChannelFilter = false,
  showLocationFilter = true,
  kpis,
  columns,
  rows,
  chart,
  previousRows,
  exportName,
}: {
  title: string;
  description: string;
  showChannelFilter?: boolean;
  showLocationFilter?: boolean;
  kpis: ReportKpi[];
  columns: ReportColumn[];
  rows: Row[];
  chart?: ReportChart;
  /** همان گزارش برای دورهٔ قبل — برای نوار مقایسه */
  previousRows?: Row[];
  exportName?: string;
}) {
  const {
    locationId,
    channel,
    datePreset,
    setLocationId,
    setChannel,
    setDatePreset,
    locationLocked,
    channelLocked,
  } = useWorkspace();

  /** ستون‌های عددی برای مقایسه با دورهٔ قبل */
  const numericColumns = useMemo(
    () =>
      columns.filter(
        (column) => column.format === "money" || column.format === "number",
      ),
    [columns],
  );

  const comparisons = useMemo(() => {
    if (!previousRows) return [];
    return numericColumns.slice(0, 3).map((column) => {
      const current = sumColumn(rows, column.key);
      const previous = sumColumn(previousRows, column.key);
      const delta =
        previous === 0 ? (current === 0 ? 0 : 100) : ((current - previous) / previous) * 100;
      return { column, current, previous, delta };
    });
  }, [numericColumns, rows, previousRows]);

  const tableColumns = useMemo<DataTableColumn<Row>[]>(
    () =>
      columns.map((column) => ({
        key: column.key,
        header: column.label,
        value: (row) => {
          const raw = row[column.key];
          if (column.format === "text" || column.format === undefined) {
            return String(raw ?? "");
          }
          return Number(raw) || 0;
        },
        cell: (row) => (
          <span className={column.format === "text" ? "" : "tabular-nums"}>
            {formatCell(row[column.key] ?? "—", column.format)}
          </span>
        ),
      })),
    [columns],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            <HeaderButton variant="secondary" onClick={() => window.print()}>
              <Printer className="ml-1.5 size-4" />
              چاپ
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() =>
                downloadCsv(
                  exportName ?? "report",
                  columns.map((column) => column.label),
                  rows.map((row) =>
                    columns.map((column) => row[column.key] ?? ""),
                  ),
                )
              }
            >
              <FileDown className="ml-1.5 size-4" />
              خروجی CSV
            </HeaderButton>
          </>
        }
      />

      <Panel title="فیلتر گزارش" bodyClassName="flex flex-wrap gap-2">
        <select
          value={datePreset}
          onChange={(e) => setDatePreset(e.target.value as DatePreset)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="today">امروز</option>
          <option value="7d">۷ روز اخیر</option>
          <option value="month">ماه جاری</option>
        </select>
        {showLocationFilter && (
          <select
            value={locationId}
            disabled={locationLocked}
            onChange={(e) =>
              setLocationId(e.target.value as LocationId | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm disabled:opacity-60"
          >
            <option value="all">همه محل‌ها</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
        )}
        {showChannelFilter && (
          <select
            value={channel}
            disabled={channelLocked}
            onChange={(e) => setChannel(e.target.value as Channel | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm disabled:opacity-60"
          >
            <option value="all">همه کانال‌ها</option>
            {(Object.keys(channelLabels) as Channel[]).map((key) => (
              <option key={key} value={key}>
                {channelLabels[key]}
              </option>
            ))}
          </select>
        )}
        <p className="flex items-center text-xs text-slate-500">
          بازه: {datePresetLabel(datePreset)}
        </p>
      </Panel>

      {kpis.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => (
            <StatCard
              key={kpi.title}
              title={kpi.title}
              value={kpi.value}
              hint={kpi.hint}
              icon={kpi.icon}
              accent={kpi.accent}
            />
          ))}
        </div>
      )}

      {comparisons.length > 0 && (
        <Panel
          title="مقایسه با دورهٔ قبل"
          description={comparisonLabel(datePreset)}
          bodyClassName="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
        >
          {comparisons.map((item) => {
            const up = item.delta >= 0;
            return (
              <div
                key={item.column.key}
                className="rounded-xl border border-slate-200 px-3 py-2.5"
              >
                <p className="text-xs text-slate-500">
                  جمع {item.column.label}
                </p>
                <p className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                  {formatCell(item.current, item.column.format)}
                </p>
                <div className="mt-1 flex items-center gap-1.5 text-xs">
                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5 font-medium",
                      up ? "text-emerald-600" : "text-rose-600",
                    )}
                  >
                    {up ? (
                      <TrendingUp className="size-3.5" />
                    ) : (
                      <TrendingDown className="size-3.5" />
                    )}
                    {formatPercent(item.delta)}
                  </span>
                  <span className="text-slate-400">
                    دورهٔ قبل: {formatCell(item.previous, item.column.format)}
                  </span>
                </div>
              </div>
            );
          })}
        </Panel>
      )}

      {chart && <ReportChartPanel chart={chart} />}

      <Panel title="جزئیات" bodyClassName="p-0">
        <DataTable
          rows={rows}
          columns={tableColumns}
          rowKey={(row) =>
            String(row[columns[0]?.key ?? ""] ?? Math.random())
          }
          searchPlaceholder="جستجو در ردیف‌های گزارش…"
          exportName={exportName ?? "report"}
          pageSize={15}
          emptyTitle="داده‌ای برای این فیلتر نیست"
          emptyDescription="بازه تاریخ، شعبه یا کانال را تغییر دهید تا ردیف‌های گزارش نمایش داده شوند."
          footer={
            numericColumns.length > 0 && rows.length > 0 ? (
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold">
                {columns.map((column, index) => (
                  <td key={column.key} className="px-3 py-2.5 text-slate-800">
                    {index === 0
                      ? "جمع کل"
                      : column.format === "money" || column.format === "number"
                        ? formatCell(sumColumn(rows, column.key), column.format)
                        : ""}
                  </td>
                ))}
              </tr>
            ) : null
          }
        />
      </Panel>
    </div>
  );
}
