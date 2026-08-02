"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  accountTxnSourceLabels,
  accountTransactions,
  getAccountName,
  getLiquidAccounts,
} from "@/lib/data/accounts";
import { getLocationName, locations } from "@/lib/data/locations";
import type { AccountTxnDirection, AccountTxnSource } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

export function PaymentAccountReportPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [accountId, setAccountId] = useState("all");
  const [branchId, setBranchId] = useState("all");
  const [direction, setDirection] = useState<AccountTxnDirection | "all">(
    "all",
  );
  const [source, setSource] = useState<AccountTxnSource | "all">("all");
  const [toast, setToast] = useState<string | null>(null);

  const liquidAccounts = getLiquidAccounts();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accountTransactions
      .filter((txn) => {
        const locFilter =
          locationId !== "all" ? locationId : branchId !== "all" ? branchId : "all";
        if (locFilter !== "all" && txn.locationId !== locFilter) return false;
        if (accountId !== "all" && txn.accountId !== accountId) return false;
        if (direction !== "all" && txn.direction !== direction) return false;
        if (source !== "all" && txn.source !== source) return false;
        if (!q) return true;
        return (
          txn.reference.toLowerCase().includes(q) ||
          txn.description.toLowerCase().includes(q) ||
          getAccountName(txn.accountId).toLowerCase().includes(q) ||
          txn.createdBy.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [locationId, branchId, accountId, direction, source, query]);

  const stats = useMemo(() => {
    const inflow = filtered
      .filter((item) => item.direction === "in")
      .reduce((sum, item) => sum + item.amount, 0);
    const outflow = filtered
      .filter((item) => item.direction === "out")
      .reduce((sum, item) => sum + item.amount, 0);
    return {
      count: filtered.length,
      inflow,
      outflow,
      net: inflow - outflow,
    };
  }, [filtered]);

  const showToast = () => {
    setToast("دانلود Excel شروع شد (دمو)");
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارش تراکنش‌ها"
        description="ورود و خروج وجه با فیلتر حساب و شعبه"
        actions={
          <HeaderButton variant="secondary" onClick={showToast}>
            خروجی Excel
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="تعداد تراکنش"
          value={formatNumber(stats.count)}
          icon={Wallet}
          accent="teal"
        />
        <StatCard
          title="ورود وجه"
          value={formatMoney(stats.inflow)}
          icon={ArrowDownLeft}
          accent="blue"
        />
        <StatCard
          title="خروج وجه"
          value={formatMoney(stats.outflow)}
          icon={ArrowUpRight}
          accent="amber"
        />
        <StatCard
          title="خالص"
          value={formatMoney(stats.net)}
          icon={Wallet}
          accent="slate"
        />
      </div>

      <Panel title="تراکنش‌های حساب" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو مرجع، شرح، حساب..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه حساب‌ها</option>
            {liquidAccounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            disabled={locationId !== "all"}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm disabled:opacity-60"
          >
            <option value="all">همه شعب</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
          <select
            value={direction}
            onChange={(e) =>
              setDirection(e.target.value as AccountTxnDirection | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">ورود و خروج</option>
            <option value="in">فقط ورود</option>
            <option value="out">فقط خروج</option>
          </select>
          <select
            value={source}
            onChange={(e) =>
              setSource(e.target.value as AccountTxnSource | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه منابع</option>
            {(Object.keys(accountTxnSourceLabels) as AccountTxnSource[]).map(
              (key) => (
                <option key={key} value={key}>
                  {accountTxnSourceLabels[key]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">تاریخ</th>
                <th className="px-3 py-2.5 text-right font-medium">حساب</th>
                <th className="px-3 py-2.5 text-right font-medium">شعبه</th>
                <th className="px-3 py-2.5 text-right font-medium">مرجع</th>
                <th className="px-3 py-2.5 text-right font-medium">شرح</th>
                <th className="px-3 py-2.5 text-right font-medium">منبع</th>
                <th className="px-3 py-2.5 text-right font-medium">نوع</th>
                <th className="px-3 py-2.5 text-right font-medium">مبلغ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((txn) => (
                <tr key={txn.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 text-slate-600">
                    {formatJalaliShort(txn.date)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-800">
                    {getAccountName(txn.accountId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(txn.locationId)}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-500">
                    {txn.reference}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {txn.description}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {accountTxnSourceLabels[txn.source]}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={txn.direction === "in" ? "success" : "danger"}
                    >
                      {txn.direction === "in" ? "ورود" : "خروج"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(txn.amount, false)}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    با فیلتر فعلی تراکنشی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          نمایش {formatNumber(filtered.length)} تراکنش
          {locationId !== "all" &&
            ` · فیلتر محل: ${getLocationName(locationId)}`}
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
