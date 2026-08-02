"use client";

import { FileDown, FileText } from "lucide-react";
import { useState } from "react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ReportChartPanel } from "@/components/reports/report-chart";
import { channelLabels } from "@/lib/data/channels";
import { locations } from "@/lib/data/locations";
import { datePresetLabel } from "@/lib/reports/filters";
import type {
  ReportChart,
  ReportColumn,
  ReportKpi,
} from "@/lib/reports/types";
import type { Channel, DatePreset, LocationId } from "@/lib/types";
import { formatMoney, formatNumber, formatPercent } from "@/lib/utils/format";
import { useWorkspace } from "@/lib/workspace/context";

function formatCell(
  value: string | number,
  format?: ReportColumn["format"],
) {
  if (format === "money") return formatMoney(Number(value), false);
  if (format === "number") return formatNumber(Number(value));
  if (format === "percent") return formatPercent(Number(value));
  return String(value);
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
}: {
  title: string;
  description: string;
  showChannelFilter?: boolean;
  showLocationFilter?: boolean;
  kpis: ReportKpi[];
  columns: ReportColumn[];
  rows: Array<Record<string, string | number>>;
  chart?: ReportChart;
}) {
  const {
    locationId,
    channel,
    datePreset,
    setLocationId,
    setChannel,
    setDatePreset,
  } = useWorkspace();
  const [toast, setToast] = useState<string | null>(null);

  const exportToast = (kind: "Excel" | "PDF") => {
    setToast(`دانلود ${kind} شروع شد`);
    window.setTimeout(() => setToast(null), 2200);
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
              onClick={() => exportToast("PDF")}
            >
              <FileText className="ml-1.5 size-4" />
              PDF
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() => exportToast("Excel")}
            >
              <FileDown className="ml-1.5 size-4" />
              Excel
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
            onChange={(e) =>
              setLocationId(e.target.value as LocationId | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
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
            onChange={(e) => setChannel(e.target.value as Channel | "all")}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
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

      {chart && <ReportChartPanel chart={chart} />}

      <Panel title="جزئیات" bodyClassName="p-0">
        <div className="overflow-x-auto">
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
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, index) => (
                <tr key={index} className="hover:bg-slate-50/80">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className="px-3 py-2.5 tabular-nums text-slate-700"
                    >
                      {formatCell(row[column.key] ?? "—", column.format)}
                    </td>
                  ))}
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length}>
                    <EmptyState
                      title="داده‌ای برای این فیلتر نیست"
                      description="بازه تاریخ، شعبه یا کانال را تغییر دهید تا ردیف‌های گزارش نمایش داده شوند."
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-500">
          {formatNumber(rows.length)} ردیف
        </p>
      </Panel>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
