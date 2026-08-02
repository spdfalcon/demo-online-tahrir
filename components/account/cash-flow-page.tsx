"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp, TrendingDown, TrendingUp } from "lucide-react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { cashFlowRows } from "@/lib/data/accounts";
import { formatMoney } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const sectionLabels = {
  operating: "فعالیت‌های عملیاتی",
  investing: "فعالیت‌های سرمایه‌گذاری",
  financing: "فعالیت‌های تأمین مالی",
} as const;

export function CashFlowPage() {
  const [toast, setToast] = useState<string | null>(null);

  const summary = useMemo(() => {
    const operating = cashFlowRows
      .filter((row) => row.section === "operating")
      .reduce((sum, row) => sum + row.amount, 0);
    const investing = cashFlowRows
      .filter((row) => row.section === "investing")
      .reduce((sum, row) => sum + row.amount, 0);
    const financing = cashFlowRows
      .filter((row) => row.section === "financing")
      .reduce((sum, row) => sum + row.amount, 0);
    const net = operating + investing + financing;
    return { operating, investing, financing, net };
  }, []);

  const sections = (
    Object.keys(sectionLabels) as Array<keyof typeof sectionLabels>
  ).map((key) => ({
    key,
    title: sectionLabels[key],
    rows: cashFlowRows.filter((row) => row.section === key),
    total: cashFlowRows
      .filter((row) => row.section === key)
      .reduce((sum, row) => sum + row.amount, 0),
  }));

  const showToast = () => {
    setToast("دانلود Excel شروع شد (دمو)");
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="جریان نقدی"
        description="ورود و خروج وجه نقد طی دوره — سازگار با فروش، خرید و هزینه دمو"
        actions={
          <HeaderButton variant="secondary" onClick={showToast}>
            خروجی Excel
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="جریان عملیاتی"
          value={formatMoney(summary.operating)}
          icon={ArrowDownUp}
          accent="teal"
        />
        <StatCard
          title="سرمایه‌گذاری"
          value={formatMoney(summary.investing)}
          icon={TrendingDown}
          accent="amber"
        />
        <StatCard
          title="تأمین مالی"
          value={formatMoney(summary.financing)}
          icon={TrendingUp}
          accent="blue"
        />
        <StatCard
          title="خالص تغییر نقد"
          value={formatMoney(summary.net)}
          icon={ArrowDownUp}
          accent="slate"
        />
      </div>

      <div className="space-y-4">
        {sections.map((section) => (
          <Panel key={section.key} title={section.title} bodyClassName="p-0">
            <table className="min-w-full text-sm">
              <tbody className="divide-y divide-slate-100">
                {section.rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-3 py-2.5 text-slate-700">{row.label}</td>
                    <td
                      className={cn(
                        "px-3 py-2.5 text-left tabular-nums font-medium",
                        row.amount >= 0 ? "text-emerald-700" : "text-rose-700",
                      )}
                    >
                      {formatMoney(row.amount, false)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold">
                  <td className="px-3 py-2.5 text-slate-800">جمع بخش</td>
                  <td
                    className={cn(
                      "px-3 py-2.5 text-left tabular-nums",
                      section.total >= 0 ? "text-emerald-800" : "text-rose-800",
                    )}
                  >
                    {formatMoney(section.total, false)}
                  </td>
                </tr>
              </tbody>
            </table>
          </Panel>
        ))}
      </div>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
