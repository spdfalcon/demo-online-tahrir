"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ReportShell } from "@/components/reports/report-shell";
import { reportMap } from "@/lib/reports/definitions";
import { previousPreset } from "@/lib/reports/types";
import { useWorkspace } from "@/lib/workspace/context";

export function ReportPage({ slug }: { slug: string }) {
  const report = reportMap[slug];
  const { locationId, channel, datePreset } = useWorkspace();

  const built = useMemo(() => {
    if (!report) return null;
    return report.build({ locationId, channel, datePreset });
  }, [report, locationId, channel, datePreset]);

  /** همان گزارش برای دورهٔ قبل تا نوار مقایسه پر شود */
  const previous = useMemo(() => {
    if (!report) return null;
    return report.build({
      locationId,
      channel,
      datePreset: previousPreset(datePreset),
    });
  }, [report, locationId, channel, datePreset]);

  if (!report || !built) {
    return (
      <p className="p-6 text-sm text-slate-500">گزارش مورد نظر یافت نشد.</p>
    );
  }

  return (
    <div className="space-y-3">
      {slug === "profit-loss" && (
        <div className="rounded-xl border border-teal-200 bg-teal-50/80 px-4 py-3 text-sm text-teal-900 print:hidden">
          نسخه تحلیلی چندکاناله با آبشار و حاشیه شعبه:{" "}
          <Link
            href="/analytics/reports/profit-loss"
            className="font-medium underline underline-offset-2"
          >
            تحلیل و کنترل · سود و زیان
          </Link>
        </div>
      )}
      <ReportShell
        title={report.title}
        description={report.description}
        showChannelFilter={report.showChannelFilter}
        showLocationFilter={report.showLocationFilter}
        kpis={built.kpis}
        columns={built.columns}
        rows={built.rows}
        chart={built.chart}
        previousRows={previous?.rows}
        exportName={`report-${slug}`}
      />
    </div>
  );
}
