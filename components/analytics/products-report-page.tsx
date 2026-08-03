"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  Eye,
  FileDown,
  MessageSquare,
  Package,
  Percent,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import {
  BarChartCard,
  LineChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import {
  buildProductsAnalyticsPayload,
  getProductFocusDonut,
  type ProductAnalyticsRow,
} from "@/lib/analytics/build-products-report";
import { useSyncedAnalyticsFilter } from "@/lib/analytics/use-synced-filter";
import {
  VSI_SEGMENT_ORDER,
  type VsiSegmentKey,
} from "@/lib/data/analytics/product-vsi";
import { getLocationName } from "@/lib/data/locations";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";

function MiniList({
  title,
  rows,
  valueKey,
}: {
  title: string;
  rows: ProductAnalyticsRow[];
  valueKey: "periodQty" | "periodViews" | "conversionPct" | "searches";
}) {
  return (
    <div className="rounded-lg border border-slate-100 p-3">
      <p className="mb-2 text-xs font-semibold text-slate-700">{title}</p>
      {rows.length === 0 ? (
        <p className="text-xs text-slate-400">موردی نیست</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((row) => (
            <li key={row.id} className="flex items-start justify-between gap-2 text-xs">
              <span className="min-w-0 truncate text-slate-700">{row.name}</span>
              <span className="shrink-0 tabular-nums text-slate-500">
                {valueKey === "conversionPct"
                  ? `${formatNumber(row.conversionPct)}٪`
                  : formatNumber(row[valueKey])}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StockTooltip({ row }: { row: ProductAnalyticsRow }) {
  const locs = (Object.keys(row.stockByLocation) as Array<keyof typeof row.stockByLocation>)
    .filter((id) => id !== "LOC-WH")
    .map((id) => `${getLocationName(id).replace("شعبه ", "").replace("فروشگاه ", "")}: ${formatNumber(row.stockByLocation[id])}`)
    .join(" · ");
  return (
    <span className="cursor-help border-b border-dotted border-slate-300" title={locs}>
      {formatNumber(row.stockTotal)}
    </span>
  );
}

export function ProductsAnalyticsReportPage() {
  const { filter, onFilterChange } = useSyncedAnalyticsFilter();
  const [selectedGroup, setSelectedGroup] = useState<VsiSegmentKey | "all">("all");
  const [focusId, setFocusId] = useState<string>("");
  const [page, setPage] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const pageSize = 10;

  const data = useMemo(
    () => buildProductsAnalyticsPayload(filter, selectedGroup),
    [filter, selectedGroup],
  );

  const focusRow =
    data.products.find((p) => p.id === focusId) ?? data.products[0] ?? null;

  const focusDonut = focusRow ? getProductFocusDonut(focusRow) : [];

  const groupKpis =
    selectedGroup === "all"
      ? null
      : data.vsiGroups.find((g) => g.key === selectedGroup);

  const paged = data.products.slice(page * pageSize, page * pageSize + pageSize);
  const pageCount = Math.max(1, Math.ceil(data.products.length / pageSize));

  const handleFilterChange = (next: typeof filter) => {
    onFilterChange(next);
    setPage(0);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · کالاها"
        description="وضعیت کاتالوگ، گروه‌های VSI، موجودی چندشعبه‌ای و سهم کانال فروش"
        actions={
          <>
            <HeaderButton href="/analytics/ops/products" variant="secondary">
              عملیات کالاها
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() => {
                setToast("دانلود PDF شروع شد");
                window.setTimeout(() => setToast(null), 2200);
              }}
            >
              PDF
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() => {
                setToast("دانلود Excel شروع شد");
                window.setTimeout(() => setToast(null), 2200);
              }}
            >
              <FileDown className="ml-1.5 size-4" />
              Excel
            </HeaderButton>
          </>
        }
      />

      <AnalyticsFilterBar
        value={filter}
        onChange={handleFilterChange}
        title="فیلتر گزارش کالاها"
        description="بازه، شعبه و کانال روی KPI، VSI و جداول اثر می‌گذارد — هم‌گام با هدر"
        showDateBasis={false}
      />

      {/* شاخص‌های کلی */}
      <SectionPanel
        title="شاخص‌های کلی"
        description="فعال، موجودی، فروش و بازدید دوره"
        icon={Package}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <AnalyticsKpiCard title="محصولات فعال" value={formatNumber(data.kpis.active)} icon={Package} accent="teal" />
          <AnalyticsKpiCard title="موجود" value={formatNumber(data.kpis.inStock)} icon={Boxes} accent="blue" />
          <AnalyticsKpiCard title="موجودی کم" value={formatNumber(data.kpis.lowStock)} icon={AlertTriangle} accent="amber" />
          <AnalyticsKpiCard title="بدون فروش در بازه" value={formatNumber(data.kpis.noSales)} icon={ShoppingBag} accent="rose" />
          <AnalyticsKpiCard title="فروش دوره" value={formatMoney(data.kpis.periodRevenue, false)} icon={ShoppingBag} accent="teal" />
          <AnalyticsKpiCard title="بازدید دوره" value={formatNumber(data.kpis.periodViews)} icon={Eye} accent="blue" />
          <AnalyticsKpiCard title="دارای تخفیف" value={formatNumber(data.kpis.withDiscount)} icon={Percent} accent="violet" />
          <AnalyticsKpiCard title="جستجوی کل" value={formatNumber(data.kpis.searches)} icon={Search} accent="slate" />
        </div>
      </SectionPanel>

      {/* تعامل و جستجو */}
      <SectionPanel
        title="تعامل و جستجو"
        description="نقد، سوال و جستجوی بازه"
        icon={MessageSquare}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <AnalyticsKpiCard title="نقد در انتظار" value={formatNumber(data.engagement.reviewsPending)} icon={MessageSquare} accent="amber" />
          <AnalyticsKpiCard title="نقد تاییدشده" value={formatNumber(data.engagement.reviewsApproved)} icon={Star} accent="teal" />
          <AnalyticsKpiCard title="سوال بی‌پاسخ" value={formatNumber(data.engagement.unansweredQuestions)} icon={MessageSquare} accent="rose" />
          <AnalyticsKpiCard title="جستجو در بازه" value={formatNumber(data.engagement.periodSearches)} icon={Search} accent="blue" />
        </div>
      </SectionPanel>

      {/* تحلیل بازه */}
      <SectionPanel
        title="تحلیل کلی بازه"
        description="نرخ تبدیل و نقاط ضعف کاتالوگ"
        icon={Percent}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <AnalyticsKpiCard title="میانگین تبدیل" value={`${formatNumber(data.periodAnalysis.avgConversion)}٪`} icon={Percent} accent="teal" />
          <AnalyticsKpiCard title="بدون بازدید" value={formatNumber(data.periodAnalysis.noViews)} icon={Eye} accent="slate" />
          <AnalyticsKpiCard title="بازدید بدون فروش" value={formatNumber(data.periodAnalysis.viewsNoSales)} icon={AlertTriangle} accent="amber" />
          <AnalyticsKpiCard title="بدون فروش" value={formatNumber(data.periodAnalysis.noSales)} icon={ShoppingBag} accent="rose" />
        </div>
      </SectionPanel>

      {/* VSI */}
      <SectionPanel
        title="گروه‌های VSI"
        description="هشت‌گانه بازدید / فروش / علاقمندی — کلیک روی گروه فیلتر نمودار روزانه"
        icon={Sparkles}
        action={
          <select
            className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs"
            value={selectedGroup}
            onChange={(e) =>
              setSelectedGroup(e.target.value as VsiSegmentKey | "all")
            }
          >
            <option value="all">همه گروه‌ها</option>
            {VSI_SEGMENT_ORDER.map((key) => (
              <option key={key} value={key}>
                {data.vsiGroups.find((g) => g.key === key)?.name}
              </option>
            ))}
          </select>
        }
      >
        {groupKpis && (
          <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <AnalyticsKpiCard title="بازدید گروه" value={formatNumber(groupKpis.periodViews)} icon={Eye} accent="blue" />
            <AnalyticsKpiCard title="فروش گروه" value={formatNumber(groupKpis.periodQty)} icon={ShoppingBag} accent="teal" />
            <AnalyticsKpiCard title="درآمد گروه" value={formatMoney(groupKpis.periodRevenue, false)} icon={ShoppingBag} accent="amber" />
            <AnalyticsKpiCard
              title="نرخ تبدیل"
              value={groupKpis.conversionPct == null ? "—" : `${formatNumber(groupKpis.conversionPct)}٪`}
              icon={Percent}
              accent="violet"
            />
            <AnalyticsKpiCard title="تعداد محصول" value={formatNumber(groupKpis.productCount)} icon={Package} accent="slate" />
          </div>
        )}

        <div className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {data.vsiGroups.map((g) => (
            <button
              key={g.key}
              type="button"
              onClick={() => setSelectedGroup(g.key === selectedGroup ? "all" : g.key)}
              className={`rounded-xl border p-3 text-right transition ${
                selectedGroup === g.key
                  ? "border-teal-600 bg-teal-50/60 ring-1 ring-teal-600/30"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: g.color }} />
                <span className="text-sm font-semibold text-slate-800">{g.name}</span>
                <span className="mr-auto text-xs tabular-nums text-slate-500">
                  {formatNumber(g.productCount)}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-4 text-slate-500">{g.description}</p>
              <p className="mt-1 text-[10px] text-slate-400">{g.rule}</p>
            </button>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <PieChartCard title="توزیع ۸ گروه محصول" data={data.vsiDistribution} donut />
          <BarChartCard
            title="۱۰ محصول برتر درآمد"
            data={data.topRevenue}
            bars={[{ key: "value", color: "#0f766e", name: "درآمد" }]}
            layout="vertical"
          />
          <BarChartCard
            title="بازدید و فروش به تفکیک گروه"
            data={data.groupCompare}
            bars={[
              { key: "views", color: "#94a3b8", name: "بازدید" },
              { key: "sales", color: "#0f766e", name: "فروش" },
            ]}
            money={false}
          />
          <LineChartCard
            title="بازدید و فروش روزانه گروه"
            description={
              selectedGroup === "all"
                ? "همه گروه‌ها"
                : data.vsiGroups.find((g) => g.key === selectedGroup)?.name
            }
            data={data.groupDaily}
            series={[
              { key: "views", color: "#2563eb", name: "بازدید" },
              { key: "sales", color: "#0f766e", name: "فروش" },
            ]}
          />
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-3 py-2 text-right font-medium">گروه</th>
                <th className="px-3 py-2 text-right font-medium">تعداد</th>
                <th className="px-3 py-2 text-right font-medium">سهم</th>
                <th className="px-3 py-2 text-right font-medium">بازدید</th>
                <th className="px-3 py-2 text-right font-medium">فروش</th>
                <th className="px-3 py-2 text-right font-medium">درآمد</th>
                <th className="px-3 py-2 text-right font-medium">تبدیل</th>
              </tr>
            </thead>
            <tbody>
              {data.vsiGroups.map((g) => (
                <tr key={g.key} className="border-t border-slate-50">
                  <td className="px-3 py-2">
                    <span className="inline-flex items-center gap-2">
                      <span className="size-2 rounded-full" style={{ background: g.color }} />
                      {g.name}
                    </span>
                  </td>
                  <td className="px-3 py-2 tabular-nums">{formatNumber(g.productCount)}</td>
                  <td className="px-3 py-2 tabular-nums">{formatNumber(g.sharePct)}٪</td>
                  <td className="px-3 py-2 tabular-nums">{formatNumber(g.periodViews)}</td>
                  <td className="px-3 py-2 tabular-nums">{formatNumber(g.periodQty)}</td>
                  <td className="px-3 py-2 tabular-nums">{formatMoney(g.periodRevenue, false)}</td>
                  <td className="px-3 py-2 tabular-nums">
                    {g.conversionPct == null ? "—" : `${formatNumber(g.conversionPct)}٪`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionPanel>

      {/* لیست‌های عملکرد */}
      <SectionPanel title="لیست‌های عملکرد" description="برترین‌ها و نقاط ضعف" icon={Star}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <MiniList title="پرفروش‌ترین" rows={data.lists.topSales} valueKey="periodQty" />
          <MiniList title="پربازدیدترین" rows={data.lists.topViews} valueKey="periodViews" />
          <MiniList title="بهترین نرخ تبدیل" rows={data.lists.topConversion} valueKey="conversionPct" />
          <MiniList title="پرجستجوترین" rows={data.lists.topSearched} valueKey="searches" />
          <MiniList title="بدون بازدید" rows={data.lists.noViews} valueKey="periodViews" />
          <MiniList title="بازدید بدون فروش" rows={data.lists.viewsNoSales} valueKey="periodViews" />
        </div>
      </SectionPanel>

      {/* دسته + موجودی + top charts */}
      <SectionPanel title="دسته، موجودی و رتبه‌بندی" description="فروش/بازدید دسته و توزیع موجودی" icon={Boxes}>
        <div className="grid gap-4 xl:grid-cols-2">
          <BarChartCard
            title="فروش دسته‌ها"
            data={data.categorySales}
            bars={[{ key: "value", color: "#0f766e", name: "فروش" }]}
          />
          <BarChartCard
            title="بازدید دسته‌ها"
            data={data.categoryViews}
            bars={[{ key: "value", color: "#2563eb", name: "بازدید" }]}
            money={false}
          />
          <PieChartCard title="وضعیت موجودی" data={data.stockDist} donut />
          <BarChartCard
            title="بیشترین فروش"
            data={data.topSales}
            bars={[{ key: "value", color: "#059669", name: "تعداد" }]}
            money={false}
            layout="vertical"
          />
          <BarChartCard
            title="بیشترین بازدید دوره"
            data={data.topViews}
            bars={[{ key: "value", color: "#2563eb", name: "بازدید" }]}
            money={false}
            layout="vertical"
          />
          <BarChartCard
            title="بیشترین جستجو"
            data={data.topSearched}
            bars={[{ key: "value", color: "#7c3aed", name: "جستجو" }]}
            money={false}
            layout="vertical"
          />
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-3 py-2 text-right font-medium">دسته</th>
                <th className="px-3 py-2 text-right font-medium">محصول</th>
                <th className="px-3 py-2 text-right font-medium">درآمد</th>
                <th className="px-3 py-2 text-right font-medium">بازدید</th>
                <th className="px-3 py-2 text-right font-medium">فروش</th>
                <th className="px-3 py-2 text-right font-medium">موجودی کم</th>
              </tr>
            </thead>
            <tbody>
              {data.categoryTable.map((c) => (
                <tr key={c.id} className="border-t border-slate-50">
                  <td className="px-3 py-2 font-medium">{c.name}</td>
                  <td className="px-3 py-2 tabular-nums">{formatNumber(c.productCount)}</td>
                  <td className="px-3 py-2 tabular-nums">{formatMoney(c.revenue, false)}</td>
                  <td className="px-3 py-2 tabular-nums">{formatNumber(c.views)}</td>
                  <td className="px-3 py-2 tabular-nums">{formatNumber(c.qty)}</td>
                  <td className="px-3 py-2 tabular-nums">{formatNumber(c.lowStock)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionPanel>

      {/* تمرکز تک‌محصول */}
      <SectionPanel
        title="تمرکز تک‌محصول"
        description="پروفایل محصول + نسبت بازدید/فروش"
        icon={Eye}
        action={
          <select
            className="h-8 max-w-xs rounded-lg border border-slate-200 bg-white px-2 text-xs"
            value={focusRow?.id ?? ""}
            onChange={(e) => setFocusId(e.target.value)}
          >
            {data.products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        }
      >
        {focusRow && (
          <div className="grid gap-4 xl:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 xl:col-span-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{focusRow.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {focusRow.sku} · {focusRow.brand} · {focusRow.category}
                  </p>
                </div>
                <span
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium text-white"
                  style={{ background: focusRow.segmentColor }}
                >
                  {focusRow.segmentLabel} · VSI {focusRow.vsiCode}
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="text-[11px] text-slate-500">بازدید دوره</p>
                  <p className="text-sm font-semibold tabular-nums">{formatNumber(focusRow.periodViews)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">فروش دوره</p>
                  <p className="text-sm font-semibold tabular-nums">{formatNumber(focusRow.periodQty)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">درآمد</p>
                  <p className="text-sm font-semibold tabular-nums">{formatMoney(focusRow.periodRevenue, false)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">نرخ تبدیل</p>
                  <p className="text-sm font-semibold tabular-nums">{formatNumber(focusRow.conversionPct)}٪</p>
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[11px] text-slate-500">
                  <span>نوار تبدیل</span>
                  <span className="tabular-nums">{formatNumber(focusRow.conversionPct)}٪</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-teal-600"
                    style={{ width: `${Math.min(100, focusRow.conversionPct * 8)}%` }}
                  />
                </div>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
                  <p className="text-[10px] text-slate-500">آنلاین</p>
                  <p className="text-sm font-semibold tabular-nums text-blue-700">
                    {formatNumber(focusRow.onlineSharePct)}٪
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
                  <p className="text-[10px] text-slate-500">حضوری</p>
                  <p className="text-sm font-semibold tabular-nums text-emerald-700">
                    {formatNumber(focusRow.instoreSharePct)}٪
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
                  <p className="text-[10px] text-slate-500">امتیاز گردش شعبه</p>
                  <p className="text-sm font-semibold tabular-nums text-slate-800">
                    {formatNumber(focusRow.storeScore)} / ۵
                  </p>
                </div>
              </div>
              <div className="mt-3 text-[11px] text-slate-500">
                موجودی شعب:{" "}
                {(Object.keys(focusRow.stockByLocation) as Array<keyof typeof focusRow.stockByLocation>)
                  .filter((id) => id !== "LOC-WH")
                  .map(
                    (id) =>
                      `${getLocationName(id).replace("شعبه ", "").replace("فروشگاه ", "")} ${formatNumber(focusRow.stockByLocation[id])}`,
                  )
                  .join(" · ")}
              </div>
            </div>
            <PieChartCard
              title="نسبت بازدید / فروش"
              data={focusDonut}
              donut
            />
          </div>
        )}
      </SectionPanel>

      {/* هشدار موجودی کم per شعبه */}
      <SectionPanel
        title="هشدار موجودی کم به‌تفکیک شعبه"
        description="نه فقط کل — هر لوکیشن زیر حداقل نسبی"
        icon={AlertTriangle}
      >
        {data.lowStockAlerts.length === 0 ? (
          <EmptyState title="هشدار موجودی کمی نیست" description="با فیلتر فعلی همه شعب در محدوده هستند." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">کالا</th>
                  <th className="px-3 py-2 text-right font-medium">SKU</th>
                  <th className="px-3 py-2 text-right font-medium">شعبه</th>
                  <th className="px-3 py-2 text-right font-medium">موجودی</th>
                  <th className="px-3 py-2 text-right font-medium">حداقل</th>
                </tr>
              </thead>
              <tbody>
                {data.lowStockAlerts.slice(0, 20).map((alert) => (
                  <tr key={`${alert.productId}-${alert.locationId}`} className="border-t border-slate-50">
                    <td className="px-3 py-2">{alert.name}</td>
                    <td className="px-3 py-2 font-mono text-xs tabular-nums">{alert.sku}</td>
                    <td className="px-3 py-2">{alert.locationName}</td>
                    <td className="px-3 py-2 tabular-nums text-amber-700">{formatNumber(alert.stock)}</td>
                    <td className="px-3 py-2 tabular-nums text-slate-500">{formatNumber(alert.minStock)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-3">
          <Link
            href="/analytics/ops/warehouse?tab=stock&low=1"
            className="text-xs font-medium text-teal-700 hover:underline"
          >
            اقدام روی موجودی کم در عملیات انبار →
          </Link>
        </div>
      </SectionPanel>

      {/* جدول محصولات */}
      <Panel
        title="جدول محصولات"
        description="کد VSI، موجودی، سهم کانال حضوری/آنلاین — صفحه ۱۰تایی"
        action={
          <span className="text-xs text-slate-500">
            {formatNumber(data.products.length)} کالا
          </span>
        }
      >
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs">
            <thead className="border-b border-slate-100 text-slate-500">
              <tr>
                <th className="px-2 py-2 text-right font-medium">کد</th>
                <th className="px-2 py-2 text-right font-medium">نام</th>
                <th className="px-2 py-2 text-right font-medium">دسته</th>
                <th className="px-2 py-2 text-right font-medium">برند</th>
                <th className="px-2 py-2 text-right font-medium">گروه VSI</th>
                <th className="px-2 py-2 text-right font-medium">V/S/I</th>
                <th className="px-2 py-2 text-right font-medium">موجودی</th>
                <th className="px-2 py-2 text-right font-medium">آنلاین٪</th>
                <th className="px-2 py-2 text-right font-medium">حضوری٪</th>
                <th className="px-2 py-2 text-right font-medium">بازدید</th>
                <th className="px-2 py-2 text-right font-medium">فروش</th>
                <th className="px-2 py-2 text-right font-medium">درآمد</th>
                <th className="px-2 py-2 text-right font-medium">تبدیل</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-slate-50 hover:bg-slate-50/80 cursor-pointer"
                  onClick={() => setFocusId(row.id)}
                >
                  <td className="px-2 py-2 font-mono tabular-nums text-slate-600">{row.sku}</td>
                  <td className="max-w-[140px] truncate px-2 py-2 font-medium text-slate-800">{row.name}</td>
                  <td className="px-2 py-2 text-slate-600">{row.category}</td>
                  <td className="px-2 py-2 text-slate-600">{row.brand}</td>
                  <td className="px-2 py-2">
                    <span className="inline-flex items-center gap-1">
                      <span className="size-1.5 rounded-full" style={{ background: row.segmentColor }} />
                      {row.segmentLabel}
                    </span>
                  </td>
                  <td className="px-2 py-2 tabular-nums">{row.vsiCode}</td>
                  <td className="px-2 py-2 tabular-nums">
                    <StockTooltip row={row} />
                  </td>
                  <td className="px-2 py-2 tabular-nums text-blue-700">{formatNumber(row.onlineSharePct)}</td>
                  <td className="px-2 py-2 tabular-nums text-emerald-700">{formatNumber(row.instoreSharePct)}</td>
                  <td className="px-2 py-2 tabular-nums">{formatNumber(row.periodViews)}</td>
                  <td className="px-2 py-2 tabular-nums">{formatNumber(row.periodQty)}</td>
                  <td className="px-2 py-2 tabular-nums">{formatMoney(row.periodRevenue, false)}</td>
                  <td className="px-2 py-2 tabular-nums">{formatNumber(row.conversionPct)}٪</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            قبلی
          </button>
          <span className="text-xs text-slate-500">
            صفحه {formatNumber(page + 1)} از {formatNumber(pageCount)}
          </span>
          <button
            type="button"
            className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            disabled={page >= pageCount - 1}
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
          >
            بعدی
          </button>
        </div>
      </Panel>

      {toast && (
        <div className="fixed bottom-6 left-6 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
