"use client";

import { BadgePercent } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { taxRates } from "@/lib/data/settings";
import { formatNumber } from "@/lib/utils/format";

const appliesLabels = {
  sale: "فروش",
  purchase: "خرید",
  both: "خرید و فروش",
} as const;

export function TaxRatesPage() {
  const defaultRate = taxRates.find((rate) => rate.isDefault);

  return (
    <div className="space-y-4">
      <PageHeader
        title="نرخ مالیات"
        description="ارزش افزوده ۹٪ و نرخ‌های نمونه دیگر"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="نرخ‌ها"
          value={formatNumber(taxRates.length)}
          icon={BadgePercent}
          accent="teal"
        />
        <StatCard
          title="نرخ پیش‌فرض"
          value={`${formatNumber(defaultRate?.rate ?? 0)}٪`}
          hint={defaultRate?.name}
          icon={BadgePercent}
          accent="blue"
        />
        <StatCard
          title="فعال"
          value={formatNumber(
            taxRates.filter((rate) => rate.status === "active").length,
          )}
          icon={BadgePercent}
          accent="amber"
        />
      </div>

      <Panel title="فهرست نرخ مالیات" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">نام</th>
                <th className="px-3 py-2.5 text-right font-medium">نرخ</th>
                <th className="px-3 py-2.5 text-right font-medium">اعمال روی</th>
                <th className="px-3 py-2.5 text-right font-medium">پیش‌فرض</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {taxRates.map((rate) => (
                <tr key={rate.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {rate.name}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(rate.rate)}٪
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {appliesLabels[rate.appliesTo]}
                  </td>
                  <td className="px-3 py-2.5">
                    {rate.isDefault ? (
                      <Badge variant="info">پیش‌فرض</Badge>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={rate.status === "active" ? "success" : "muted"}
                    >
                      {rate.status === "active" ? "فعال" : "غیرفعال"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
