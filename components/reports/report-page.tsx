"use client";

import { useMemo } from "react";
import { ReportShell } from "@/components/reports/report-shell";
import { reportMap } from "@/lib/reports/definitions";
import { useWorkspace } from "@/lib/workspace/context";

export function ReportPage({ slug }: { slug: string }) {
  const report = reportMap[slug];
  const { locationId, channel, datePreset } = useWorkspace();

  const built = useMemo(() => {
    if (!report) return null;
    return report.build({ locationId, channel, datePreset });
  }, [report, locationId, channel, datePreset]);

  if (!report || !built) {
    return (
      <p className="p-6 text-sm text-slate-500">گزارش مورد نظر یافت نشد.</p>
    );
  }

  return (
    <ReportShell
      title={report.title}
      description={report.description}
      showChannelFilter={report.showChannelFilter}
      showLocationFilter={report.showLocationFilter}
      kpis={built.kpis}
      columns={built.columns}
      rows={built.rows}
      chart={built.chart}
    />
  );
}
