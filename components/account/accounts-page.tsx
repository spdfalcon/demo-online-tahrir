"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  CreditCard,
  Search,
  Wallet,
  Landmark,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  accountTypeLabels,
  accounts,
  getLiquidAccounts,
} from "@/lib/data/accounts";
import { getLocationName } from "@/lib/data/locations";
import type { AccountType } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import { formatMoney, formatNumber } from "@/lib/utils/format";

const liquidTypes: AccountType[] = ["cash", "bank", "gateway", "petty"];

export function AccountsPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [type, setType] = useState<AccountType | "all" | "liquid">("liquid");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts
      .filter((account) => {
        if (
          locationId !== "all" &&
          account.locationId &&
          account.locationId !== locationId
        ) {
          return false;
        }
        if (type === "liquid" && !liquidTypes.includes(account.type)) {
          return false;
        }
        if (type !== "all" && type !== "liquid" && account.type !== type) {
          return false;
        }
        if (!q) return true;
        return (
          account.name.toLowerCase().includes(q) ||
          account.code.includes(q) ||
          account.note?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.code.localeCompare(b.code, "fa"));
  }, [locationId, type, query]);

  const stats = useMemo(() => {
    const liquid = getLiquidAccounts().filter(
      (account) =>
        locationId === "all" ||
        !account.locationId ||
        account.locationId === locationId,
    );
    const cash = liquid
      .filter((item) => item.type === "cash" || item.type === "petty")
      .reduce((sum, item) => sum + item.balance, 0);
    const bank = liquid
      .filter((item) => item.type === "bank")
      .reduce((sum, item) => sum + item.balance, 0);
    const gateway = liquid
      .filter((item) => item.type === "gateway")
      .reduce((sum, item) => sum + item.balance, 0);
    return {
      total: cash + bank + gateway,
      cash,
      bank,
      gateway,
      count: liquid.length,
    };
  }, [locationId]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="حساب‌ها"
        description="صندوق نقدی شعب، درگاه آنلاین، حساب بانکی مرکزی و تنخواه"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="نقد و بانک"
          value={formatMoney(stats.total)}
          hint={`${formatNumber(stats.count)} حساب فعال`}
          icon={Wallet}
          accent="teal"
        />
        <StatCard
          title="صندوق و تنخواه"
          value={formatMoney(stats.cash)}
          icon={Building2}
          accent="amber"
        />
        <StatCard
          title="حساب بانکی مرکزی"
          value={formatMoney(stats.bank)}
          icon={Landmark}
          accent="blue"
        />
        <StatCard
          title="درگاه آنلاین"
          value={formatMoney(stats.gateway)}
          icon={CreditCard}
          accent="slate"
        />
      </div>

      <Panel title="فهرست حساب‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو نام، کد حساب..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value as AccountType | "all" | "liquid")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="liquid">نقد، بانک و درگاه</option>
            <option value="all">همه حساب‌ها</option>
            {(Object.keys(accountTypeLabels) as AccountType[]).map((key) => (
              <option key={key} value={key}>
                {accountTypeLabels[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کد</th>
                <th className="px-3 py-2.5 text-right font-medium">نام حساب</th>
                <th className="px-3 py-2.5 text-right font-medium">نوع</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">مانده</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((account) => (
                <tr key={account.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-500">
                    {account.code}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">
                      {account.name}
                    </div>
                    {account.note && (
                      <div className="text-xs text-slate-400">{account.note}</div>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {accountTypeLabels[account.type]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {account.locationId
                      ? getLocationName(account.locationId)
                      : "سراسری"}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(account.balance, false)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={
                        account.status === "active" ? "success" : "muted"
                      }
                    >
                      {account.status === "active" ? "فعال" : "غیرفعال"}
                    </Badge>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    با فیلتر فعلی حسابی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
