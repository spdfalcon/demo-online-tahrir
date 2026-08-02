"use client";

import { useMemo, useState } from "react";
import { Scale } from "lucide-react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { trialBalanceRows } from "@/lib/data/accounts";
import { formatMoney, formatNumber } from "@/lib/utils/format";

export function TrialBalancePage() {
  const [toast, setToast] = useState<string | null>(null);

  const totals = useMemo(() => {
    const debit = trialBalanceRows.reduce((sum, row) => sum + row.debit, 0);
    const credit = trialBalanceRows.reduce((sum, row) => sum + row.credit, 0);
    return { debit, credit, balanced: debit === credit };
  }, []);

  const showToast = () => {
    setToast("دانلود Excel شروع شد (دمو)");
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="تراز آزمایشی"
        description="مانده بدهکار و بستانکار حساب‌ها در پایان دوره"
        actions={
          <HeaderButton variant="secondary" onClick={showToast}>
            خروجی Excel
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="جمع بدهکار"
          value={formatMoney(totals.debit)}
          icon={Scale}
          accent="teal"
        />
        <StatCard
          title="جمع بستانکار"
          value={formatMoney(totals.credit)}
          icon={Scale}
          accent="blue"
        />
        <StatCard
          title="وضعیت تراز"
          value={totals.balanced ? "متوازن" : "نامتوازن"}
          hint={`${formatNumber(trialBalanceRows.length)} حساب`}
          icon={Scale}
          accent={totals.balanced ? "slate" : "amber"}
        />
      </div>

      <Panel title="جدول تراز آزمایشی" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کد</th>
                <th className="px-3 py-2.5 text-right font-medium">نام حساب</th>
                <th className="px-3 py-2.5 text-right font-medium">بدهکار</th>
                <th className="px-3 py-2.5 text-right font-medium">بستانکار</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {trialBalanceRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-500">
                    {row.code}
                  </td>
                  <td className="px-3 py-2.5 text-slate-800">{row.name}</td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {row.debit ? formatMoney(row.debit, false) : "—"}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {row.credit ? formatMoney(row.credit, false) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 font-semibold text-slate-900">
              <tr>
                <td className="px-3 py-2.5" colSpan={2}>
                  جمع
                </td>
                <td className="px-3 py-2.5 tabular-nums">
                  {formatMoney(totals.debit, false)}
                </td>
                <td className="px-3 py-2.5 tabular-nums">
                  {formatMoney(totals.credit, false)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
