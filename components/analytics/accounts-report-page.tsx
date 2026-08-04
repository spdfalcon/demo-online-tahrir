"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { UserCircle } from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import {
  LineChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { buildAccountsAnalyticsPayload } from "@/lib/analytics/build-commerce-reports";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import { getLocationName } from "@/lib/data/locations";
import {
  formatJalaliShort,
  formatNumber,
} from "@/lib/utils/format";

const statusLabels = {
  active: "فعال",
  inactive: "غیرفعال",
  pending: "در انتظار",
} as const;

export function AccountsAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const [query, setQuery] = useState("");
  const data = useMemo(() => buildAccountsAnalyticsPayload(filter), [filter]);

  const rows = useMemo(() => {
    const q = query.trim();
    if (!q) return data.rows;
    return data.rows.filter(
      (r) =>
        r.name.includes(q) ||
        r.mobile.includes(q) ||
        (r.email?.includes(q) ?? false),
    );
  }, [data.rows, query]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · حساب‌ها"
        description="کاربران سایت، آدرس و اتصال اختیاری به خرید حضوری"
        actions={
          <>
            <HeaderButton href="/analytics/ops/accounts" variant="secondary">
              عملیات حساب‌ها
            </HeaderButton>
            <HeaderButton href="/contacts?type=customer" variant="secondary">
              مخاطبین ERP
            </HeaderButton>
          </>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={onFilterChange}
        title="فیلتر حساب‌ها"
      />

      {data.empty ? (
        <EmptyState title="حسابی نیست" description="فیلتر را عوض کنید." />
      ) : (
        <>
          <SectionPanel title="شاخص‌ها" icon={UserCircle}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {data.kpis.map((kpi) => (
                <AnalyticsKpiCard
                  key={kpi.id}
                  title={kpi.title}
                  value={formatNumber(kpi.value)}
                  hint={kpi.hint}
                  accent={kpi.accent ?? "teal"}
                  icon={UserCircle}
                />
              ))}
            </div>
          </SectionPanel>

          <SectionPanel title="نمودارها" icon={UserCircle}>
            <div className="grid gap-3 lg:grid-cols-2">
              <PieChartCard title="وضعیت حساب" data={data.statusMix} />
              <LineChartCard
                title="ثبت‌نام ماهانه"
                data={data.regTrend}
                money={false}
                series={[{ key: "count", name: "ثبت‌نام", color: "#2563eb" }]}
              />
            </div>
          </SectionPanel>

          <SectionPanel title="حساب‌های کاربران" icon={UserCircle}>
            <div className="mb-3">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجو…"
                className="h-9 w-full max-w-sm rounded-lg border border-slate-200 px-3 text-sm"
              />
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">نام</th>
                    <th className="px-3 py-2 text-right font-medium">موبایل</th>
                    <th className="px-3 py-2 text-right font-medium">شهر</th>
                    <th className="px-3 py-2 text-right font-medium">آدرس</th>
                    <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                    <th className="px-3 py-2 text-right font-medium">کانال</th>
                    <th className="px-3 py-2 text-right font-medium">حضوری؟</th>
                    <th className="px-3 py-2 text-right font-medium">آخرین ورود</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3 py-2.5 font-medium">{row.name}</td>
                      <td className="px-3 py-2.5 tabular-nums" dir="ltr">
                        {row.mobile}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{row.city}</td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(row.addressCount)}
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {statusLabels[row.status]}
                      </td>
                      <td className="px-3 py-2.5">
                        <ChannelBadge channel={row.preferredChannel} />
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {row.hasInstorePurchase ? (
                          <span className="text-amber-700">
                            بله
                            {row.nearestLocationId
                              ? ` · ${getLocationName(row.nearestLocationId)}`
                              : ""}
                          </span>
                        ) : (
                          <span className="text-slate-400">خیر</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {formatJalaliShort(row.lastLoginAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              لینک:{" "}
              <Link
                href="/contacts?type=customer"
                className="text-teal-700 hover:underline"
              >
                مخاطبین
              </Link>
            </p>
          </SectionPanel>
        </>
      )}
    </div>
  );
}
