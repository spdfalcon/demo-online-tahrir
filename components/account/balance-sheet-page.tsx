"use client";

import { useMemo, useState } from "react";
import { Scale, Building2, Landmark } from "lucide-react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { balanceSheetRows } from "@/lib/data/accounts";
import { formatMoney } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export function BalanceSheetPage() {
  const [toast, setToast] = useState<string | null>(null);

  const totals = useMemo(() => {
    const assets =
      balanceSheetRows.find((row) => row.id === "bs-a7")?.amount ?? 0;
    const liabilities =
      balanceSheetRows.find((row) => row.id === "bs-l4")?.amount ?? 0;
    const equity =
      balanceSheetRows.find((row) => row.id === "bs-e3")?.amount ?? 0;
    return { assets, liabilities, equity };
  }, []);

  const sections = [
    {
      key: "asset" as const,
      title: "دارایی‌ها",
      rows: balanceSheetRows.filter((row) => row.section === "asset"),
    },
    {
      key: "liability" as const,
      title: "بدهی‌ها",
      rows: balanceSheetRows.filter((row) => row.section === "liability"),
    },
    {
      key: "equity" as const,
      title: "حقوق صاحبان سهام",
      rows: balanceSheetRows.filter((row) => row.section === "equity"),
    },
  ];

  const showToast = () => {
    setToast("دانلود Excel شروع شد (دمو)");
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="ترازنامه"
        description="وضعیت دارایی، بدهی و حقوق صاحبان سهام — مرداد ۱۴۰۵"
        actions={
          <HeaderButton variant="secondary" onClick={showToast}>
            خروجی Excel
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="جمع دارایی‌ها"
          value={formatMoney(totals.assets)}
          icon={Building2}
          accent="teal"
        />
        <StatCard
          title="جمع بدهی‌ها"
          value={formatMoney(totals.liabilities)}
          icon={Scale}
          accent="amber"
        />
        <StatCard
          title="حقوق صاحبان سهام"
          value={formatMoney(totals.equity)}
          icon={Landmark}
          accent="blue"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {sections.map((section) => (
          <Panel key={section.key} title={section.title} bodyClassName="p-0">
            <table className="min-w-full text-sm">
              <tbody className="divide-y divide-slate-100">
                {section.rows.map((row) => {
                  const isTotal = row.label.startsWith("جمع") && !row.indent;
                  const isHeader = row.amount === 0 && !row.indent;
                  return (
                    <tr
                      key={row.id}
                      className={cn(isTotal && "bg-slate-50 font-semibold")}
                    >
                      <td
                        className={cn(
                          "px-3 py-2.5 text-slate-700",
                          row.indent && "pr-6 text-slate-600",
                          isHeader && "font-medium text-slate-800",
                        )}
                      >
                        {row.label}
                      </td>
                      <td className="px-3 py-2.5 text-left tabular-nums text-slate-800">
                        {isHeader ? "" : formatMoney(row.amount, false)}
                      </td>
                    </tr>
                  );
                })}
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
