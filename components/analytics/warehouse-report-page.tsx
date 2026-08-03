"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Boxes,
  CalendarDays,
  ClipboardList,
  FileDown,
  Package,
  Printer,
  Truck,
  Warehouse,
} from "lucide-react";
import {
  BarChartCard,
  PieChartCard,
} from "@/components/analytics/chart-card";
import { AnalyticsKpiCard } from "@/components/analytics/kpi-card";
import { SectionPanel } from "@/components/analytics/section-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import {
  buildWarehouseAnalyticsPayload,
  DELIVERY_SLOTS,
  getPickingFor,
  shippingOrderStatusColors,
  shippingOrderStatusLabels,
  stockAdjustmentReasonLabels,
  stockTransferStatusLabels,
} from "@/lib/analytics/build-warehouse-report";
import {
  addDaysIso,
  DEMO_WEEK_START,
  getWeekStart,
  type DeliverySlotId,
} from "@/lib/data/analytics/shipping-week";
import { categoryMap } from "@/lib/data/catalog";
import { getLocationName, locations } from "@/lib/data/locations";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";
import type { LocationId } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { useWorkspace } from "@/lib/workspace/context";

type TabId = "shipping" | "stock" | "movement" | "inventory";

const TABS: Array<{ id: TabId; label: string; icon: typeof Truck }> = [
  { id: "shipping", label: "ارسال آنلاین", icon: Truck },
  { id: "stock", label: "موجودی شعب", icon: Boxes },
  { id: "movement", label: "گردش و انتقال", icon: ArrowLeftRight },
  { id: "inventory", label: "انبارگردانی", icon: ClipboardList },
];

export function WarehouseAnalyticsReportPage() {
  const workspace = useWorkspace();
  const [weekOffset, setWeekOffset] = useState(0);
  const [fulfillment, setFulfillment] = useState<LocationId | "all">(
    workspace.locationId,
  );
  const [tab, setTab] = useState<TabId>("shipping");
  const [selectedCell, setSelectedCell] = useState<{
    date: string;
    slotId: DeliverySlotId;
  } | null>(null);
  const [pickingDay, setPickingDay] = useState("2026-08-02");
  const [pickingSlot, setPickingSlot] = useState<DeliverySlotId>("s15");
  const [toast, setToast] = useState<string | null>(null);
  const [ordersPage, setOrdersPage] = useState(0);

  useEffect(() => {
    setFulfillment(workspace.locationId);
  }, [workspace.locationId]);

  const syncFulfillment = (value: LocationId | "all") => {
    setFulfillment(value);
    if (value !== workspace.locationId) {
      workspace.setLocationId(value);
    }
  };

  const weekStart = getWeekStart(weekOffset);
  const data = useMemo(
    () => buildWarehouseAnalyticsPayload(weekStart, fulfillment),
    [weekStart, fulfillment],
  );

  const filteredOrders = useMemo(() => {
    if (!selectedCell) return data.orders;
    return data.orders.filter(
      (o) =>
        o.deliveryDate === selectedCell.date &&
        o.slotId === selectedCell.slotId,
    );
  }, [data.orders, selectedCell]);

  const pageSize = 12;
  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const pagedOrders = filteredOrders.slice(
    ordersPage * pageSize,
    ordersPage * pageSize + pageSize,
  );

  const baskets = useMemo(
    () => getPickingFor(weekStart, pickingDay, pickingSlot, fulfillment),
    [weekStart, pickingDay, pickingSlot, fulfillment],
  );

  const openDays = data.weekDays.slice(0, 6);

  const printPicking = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="گزارشات · انبار و ارسال"
        description="تقویم ارسال آنلاین، موجودی شعب، گردش انتقال و انبارگردانی"
        actions={
          <>
            <HeaderButton href="/analytics/ops/warehouse" variant="secondary">
              عملیات انبار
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

      {/* Filters */}
      <Panel
        title="فیلتر انبار و ارسال"
        description="هفته ارسال و شعبه fulfillment"
        bodyClassName="flex flex-wrap items-center gap-2"
      >
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            className="h-8 rounded-md px-3 text-xs font-medium text-slate-600 hover:bg-white"
            onClick={() => {
              setWeekOffset((w) => w - 1);
              setSelectedCell(null);
              setOrdersPage(0);
            }}
          >
            هفته قبل
          </button>
          <button
            type="button"
            className="h-8 rounded-md px-3 text-xs font-medium text-slate-600 hover:bg-white"
            onClick={() => {
              setWeekOffset(0);
              setSelectedCell(null);
              setOrdersPage(0);
              setPickingDay("2026-08-02");
            }}
          >
            این هفته
          </button>
          <button
            type="button"
            className="h-8 rounded-md px-3 text-xs font-medium text-slate-600 hover:bg-white"
            onClick={() => {
              setWeekOffset((w) => w + 1);
              setSelectedCell(null);
              setOrdersPage(0);
            }}
          >
            هفته بعد
          </button>
        </div>
        <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 text-xs font-medium text-teal-800">
          <CalendarDays className="size-3.5" />
          {data.weekLabel}
          {weekStart !== DEMO_WEEK_START && (
            <span className="text-teal-600/80">({weekStart})</span>
          )}
        </span>
        <select
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          value={fulfillment}
          onChange={(e) => {
            syncFulfillment(e.target.value as LocationId | "all");
            setSelectedCell(null);
            setOrdersPage(0);
          }}
        >
          <option value="all">همه محل‌های fulfillment</option>
          {locations.map((loc) => (
            <option key={loc.id} value={loc.id}>
              {loc.name}
            </option>
          ))}
        </select>
      </Panel>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm print:hidden">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium transition sm:flex-none",
                tab === t.id
                  ? "bg-teal-700 text-white"
                  : "text-slate-600 hover:bg-slate-50",
              )}
            >
              <Icon className="size-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "shipping" && (
        <div className="space-y-4">
          <SectionPanel
            title="شاخص‌های ارسال و انبار"
            description="ظرفیت هفته، وضعیت پایپ‌لاین و واحد کالا"
            icon={Truck}
          >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">
              <AnalyticsKpiCard
                title="کل سفارش هفته"
                value={formatNumber(data.shippingKpis.weekOrders)}
                hint={`ظرفیت ${formatNumber(data.shippingKpis.capacityPct)}٪`}
                icon={Package}
                accent="teal"
              />
              <AnalyticsKpiCard
                title="امروز تحویل"
                value={formatNumber(data.shippingKpis.todayDelivered)}
                hint={`در انتظار ارسال: ${formatNumber(data.shippingKpis.todayPendingShip)}`}
                icon={Truck}
                accent="blue"
              />
              <AnalyticsKpiCard title="پردازش" value={formatNumber(data.shippingKpis.processing)} icon={Package} accent="blue" />
              <AnalyticsKpiCard title="بسته‌بندی" value={formatNumber(data.shippingKpis.packaged)} icon={Package} accent="violet" />
              <AnalyticsKpiCard title="ارسال" value={formatNumber(data.shippingKpis.shipped)} icon={Truck} accent="teal" />
              <AnalyticsKpiCard title="تحویل" value={formatNumber(data.shippingKpis.delivered)} icon={Truck} accent="teal" />
              <AnalyticsKpiCard title="معوق" value={formatNumber(data.shippingKpis.delayed)} icon={CalendarDays} accent="rose" />
              <AnalyticsKpiCard title="بدون بازه" value={formatNumber(data.shippingKpis.noSlot)} icon={CalendarDays} accent="slate" />
              <AnalyticsKpiCard title="واحد کالا" value={formatNumber(data.shippingKpis.units)} icon={Boxes} accent="amber" />
              <AnalyticsKpiCard
                title="ظرفیت هفته"
                value={`${formatNumber(data.shippingKpis.capacityUsed)} / ${formatNumber(data.shippingKpis.capacityTotal)}`}
                icon={Warehouse}
                accent="slate"
              />
            </div>
          </SectionPanel>

          <SectionPanel title="نمودارهای عملیاتی" description="پایپ‌لاین روزانه، بازه زمانی و شهر مقصد" icon={Truck}>
            <div className="grid gap-4 xl:grid-cols-3">
              <BarChartCard
                title="وضعیت ارسال روزانه"
                description="پردازش → تحویل"
                className="xl:col-span-2"
                data={data.pipeline}
                xKey="label"
                money={false}
                stackId="pipe"
                bars={[
                  { key: "processing", color: "#2563eb", name: "پردازش" },
                  { key: "packaged", color: "#7c3aed", name: "بسته‌بندی" },
                  { key: "shipped", color: "#0891b2", name: "ارسال" },
                  { key: "delivered", color: "#059669", name: "تحویل" },
                ]}
              />
              <PieChartCard title="شهرهای مقصد" data={data.cities} donut />
              <BarChartCard
                title="سفارش‌ها به تفکیک بازه زمانی هفته"
                className="xl:col-span-3"
                data={data.slotsChart}
                bars={[{ key: "value", color: "#0f766e", name: "سفارش" }]}
                money={false}
              />
            </div>
          </SectionPanel>

          <SectionPanel
            title="تقویم هفتگی ارسال"
            description="کلیک روی سلول، جدول سفارش‌ها را فیلتر می‌کند — جمعه تعطیل"
            icon={CalendarDays}
            action={
              selectedCell ? (
                <button
                  type="button"
                  className="text-xs text-teal-700 hover:underline"
                  onClick={() => {
                    setSelectedCell(null);
                    setOrdersPage(0);
                  }}
                >
                  پاک کردن فیلتر سلول
                </button>
              ) : null
            }
          >
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-xs">
                <thead>
                  <tr>
                    <th className="border border-slate-100 bg-slate-50 px-2 py-2 text-right font-medium text-slate-500">
                      بازه
                    </th>
                    {openDays.map((date) => (
                      <th
                        key={date}
                        className="border border-slate-100 bg-slate-50 px-2 py-2 text-center font-medium text-slate-600"
                      >
                        {new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
                          weekday: "short",
                          day: "numeric",
                        }).format(new Date(`${date}T12:00:00`))}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_SLOTS.map((slot) => (
                    <tr key={slot.id}>
                      <td className="border border-slate-100 px-2 py-2 font-medium text-slate-700">
                        {slot.label}
                      </td>
                      {openDays.map((date) => {
                        const cell = data.calendar.find(
                          (c) => c.date === date && c.slotId === slot.id,
                        )!;
                        const active =
                          selectedCell?.date === date &&
                          selectedCell?.slotId === slot.id;
                        const hot = cell.loadPct >= 85;
                        const mid = cell.loadPct >= 55;
                        return (
                          <td key={`${date}-${slot.id}`} className="border border-slate-100 p-1">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCell({ date, slotId: slot.id });
                                setPickingDay(date);
                                setPickingSlot(slot.id);
                                setOrdersPage(0);
                              }}
                              className={cn(
                                "flex h-14 w-full flex-col items-center justify-center rounded-lg text-center transition",
                                active
                                  ? "ring-2 ring-teal-600 bg-teal-50"
                                  : hot
                                    ? "bg-rose-50 hover:bg-rose-100"
                                    : mid
                                      ? "bg-amber-50 hover:bg-amber-100"
                                      : "bg-emerald-50/70 hover:bg-emerald-100",
                              )}
                            >
                              <span className="text-sm font-semibold tabular-nums text-slate-800">
                                {formatNumber(cell.count)}
                              </span>
                              <span className="text-[10px] text-slate-500">
                                از {formatNumber(cell.capacity)}
                              </span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              جمعه ({formatJalaliShort(addDaysIso(weekStart, 6))}) بسته است.
            </p>
          </SectionPanel>

          <Panel
            title="جدول سفارش‌های هفته"
            description={
              selectedCell
                ? `فیلتر: ${formatJalaliShort(selectedCell.date)} · ${DELIVERY_SLOTS.find((s) => s.id === selectedCell.slotId)?.label}`
                : "همه سفارش‌های هفته انتخاب‌شده"
            }
            action={
              <span className="text-xs text-slate-500">
                {formatNumber(filteredOrders.length)} سفارش
              </span>
            }
          >
            {filteredOrders.length === 0 ? (
              <EmptyState
                title="سفارشی در این فیلتر نیست"
                description="شعبه fulfillment، هفته یا سلول تقویم را تغییر دهید."
                action={
                  selectedCell ? (
                    <button
                      type="button"
                      className="text-xs font-medium text-teal-700 hover:underline"
                      onClick={() => {
                        setSelectedCell(null);
                        setOrdersPage(0);
                      }}
                    >
                      پاک کردن فیلتر سلول
                    </button>
                  ) : undefined
                }
              />
            ) : (
            <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead className="border-b border-slate-100 text-slate-500">
                  <tr>
                    <th className="px-2 py-2 text-right font-medium">کد</th>
                    <th className="px-2 py-2 text-right font-medium">تحویل</th>
                    <th className="px-2 py-2 text-right font-medium">بازه</th>
                    <th className="px-2 py-2 text-right font-medium">وضعیت</th>
                    <th className="px-2 py-2 text-right font-medium">شهر</th>
                    <th className="px-2 py-2 text-right font-medium">گیرنده</th>
                    <th className="px-2 py-2 text-right font-medium">موبایل</th>
                    <th className="px-2 py-2 text-right font-medium">اقلام</th>
                    <th className="px-2 py-2 text-right font-medium">تعداد</th>
                    <th className="px-2 py-2 text-right font-medium">مبلغ</th>
                    <th className="px-2 py-2 text-right font-medium">رهگیری</th>
                    <th className="px-2 py-2 text-right font-medium">انبار</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedOrders.map((o) => (
                    <tr key={o.id} className="border-t border-slate-50 hover:bg-slate-50/80">
                      <td className="px-2 py-2 font-mono tabular-nums">{o.orderNo}</td>
                      <td className="px-2 py-2 tabular-nums">{formatJalaliShort(o.deliveryDate)}</td>
                      <td className="px-2 py-2">
                        {o.slotId
                          ? DELIVERY_SLOTS.find((s) => s.id === o.slotId)?.label
                          : "—"}
                      </td>
                      <td className="px-2 py-2">
                        <span
                          className="inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-medium text-white"
                          style={{ background: shippingOrderStatusColors[o.status] }}
                        >
                          {shippingOrderStatusLabels[o.status]}
                        </span>
                      </td>
                      <td className="px-2 py-2">{o.city}</td>
                      <td className="px-2 py-2">{o.customer}</td>
                      <td className="px-2 py-2 font-mono tabular-nums">{o.mobile}</td>
                      <td className="px-2 py-2 tabular-nums">{formatNumber(o.itemCount)}</td>
                      <td className="px-2 py-2 tabular-nums">{formatNumber(o.unitCount)}</td>
                      <td className="px-2 py-2 tabular-nums">{formatMoney(o.amount, false)}</td>
                      <td className="px-2 py-2 font-mono text-[10px]">{o.trackingCode ?? "—"}</td>
                      <td className="px-2 py-2 text-slate-600">
                        {getLocationName(o.fulfillmentLocationId)
                          .replace("شعبه ", "")
                          .replace("فروشگاه ", "")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <button
                type="button"
                className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
                disabled={ordersPage === 0}
                onClick={() => setOrdersPage((p) => Math.max(0, p - 1))}
              >
                قبلی
              </button>
              <span className="text-xs text-slate-500">
                صفحه {formatNumber(ordersPage + 1)} از {formatNumber(pageCount)}
              </span>
              <button
                type="button"
                className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
                disabled={ordersPage >= pageCount - 1}
                onClick={() => setOrdersPage((p) => Math.min(pageCount - 1, p + 1))}
              >
                بعدی
              </button>
            </div>
            </>
            )}
          </Panel>

          {/* Picking */}
          <SectionPanel
            title="برداشت از انبار"
            description="سبد فیزیکی per سفارش — قابل چاپ"
            icon={Printer}
            className="print:border-0 print:shadow-none"
            action={
              <button
                type="button"
                onClick={printPicking}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-teal-700 px-3 text-xs font-medium text-white hover:bg-teal-800 print:hidden"
              >
                <Printer className="size-3.5" />
                چاپ لیست برداشت
              </button>
            }
          >
            <div className="mb-3 flex flex-wrap gap-2 print:hidden">
              {openDays.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setPickingDay(day)}
                  className={cn(
                    "h-8 rounded-lg border px-3 text-xs",
                    pickingDay === day
                      ? "border-teal-600 bg-teal-50 text-teal-800"
                      : "border-slate-200 bg-white text-slate-600",
                  )}
                >
                  {new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
                    weekday: "short",
                    day: "numeric",
                  }).format(new Date(`${day}T12:00:00`))}
                </button>
              ))}
            </div>
            <div className="mb-4 flex flex-wrap gap-2 print:hidden">
              {DELIVERY_SLOTS.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setPickingSlot(slot.id)}
                  className={cn(
                    "h-8 rounded-lg border px-3 text-xs",
                    pickingSlot === slot.id
                      ? "border-teal-600 bg-teal-50 text-teal-800"
                      : "border-slate-200 bg-white text-slate-600",
                  )}
                >
                  {slot.label}
                </button>
              ))}
            </div>

            <div className="hidden print:block mb-4 text-center">
              <h2 className="text-lg font-bold">لیست برداشت انبار — آنلاین تحریر</h2>
              <p className="text-sm text-slate-600">
                {formatJalaliShort(pickingDay)} ·{" "}
                {DELIVERY_SLOTS.find((s) => s.id === pickingSlot)?.label}
              </p>
            </div>

            {baskets.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                برای این روز/بازه سبدی نیست
              </p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2 print:grid-cols-1">
                {baskets.map((basket) => (
                  <div
                    key={basket.orderId}
                    className="rounded-xl border border-slate-200 bg-white p-3 print:break-inside-avoid"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          سبد {basket.basketNo}
                        </p>
                        <p className="text-xs text-slate-500">
                          {basket.orderNo} · {basket.customer}
                        </p>
                      </div>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">
                        {getLocationName(basket.fulfillmentLocationId)
                          .replace("شعبه ", "")
                          .replace("فروشگاه ", "")}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {basket.lines.map((line) => (
                        <li
                          key={`${basket.orderId}-${line.sku}`}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="min-w-0 truncate">
                            <span className="font-mono text-slate-500">{line.bin}</span>
                            {" · "}
                            {line.name}
                          </span>
                          <span className="shrink-0 tabular-nums font-medium">
                            ×{formatNumber(line.qty)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </SectionPanel>
        </div>
      )}

      {tab === "stock" && (
        <div className="space-y-4">
          <SectionPanel title="موجودی به‌تفکیک محل" description="واحد، ارزش و هشدار کم‌موجودی" icon={Boxes}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {data.stockByLocation.map((loc) => (
                <div
                  key={loc.locationId}
                  className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                >
                  <p className="text-xs font-semibold text-slate-800">{loc.name}</p>
                  <p className="mt-2 text-lg font-semibold tabular-nums text-slate-900">
                    {formatNumber(loc.units)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    ارزش تقریبی {formatMoney(loc.value, false)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-[10px]">
                    <span className="rounded bg-amber-50 px-1.5 py-0.5 text-amber-700">
                      کم: {formatNumber(loc.lowStockSkus)}
                    </span>
                    <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700">
                      صفر: {formatNumber(loc.zeroStockSkus)}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">
                      SKU: {formatNumber(loc.skuCount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <BarChartCard
                title="ارزش موجودی محل‌ها"
                data={data.stockByLocation.map((l) => ({
                  name: l.name.replace("شعبه ", "").replace("فروشگاه ", "").replace("انبار ", ""),
                  value: l.value,
                }))}
                bars={[{ key: "value", color: "#0f766e", name: "ارزش" }]}
                layout="vertical"
              />
            </div>
          </SectionPanel>

          <Panel title="موجودی لحظه‌ای کالاها" description="کم‌موجودی و بدون حرکت مشخص شده‌اند">
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead className="border-b border-slate-100 text-slate-500">
                  <tr>
                    <th className="px-2 py-2 text-right font-medium">کالا</th>
                    <th className="px-2 py-2 text-right font-medium">دسته</th>
                    <th className="px-2 py-2 text-right font-medium">کل</th>
                    {locations.map((l) => (
                      <th key={l.id} className="px-2 py-2 text-right font-medium">
                        {l.name.replace("شعبه ", "").replace("فروشگاه ", "").replace("انبار ", "").slice(0, 6)}
                      </th>
                    ))}
                    <th className="px-2 py-2 text-right font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {data.stockRows.slice(0, 24).map((row) => (
                    <tr key={row.id} className="border-t border-slate-50">
                      <td className="max-w-[140px] truncate px-2 py-2 font-medium">{row.name}</td>
                      <td className="px-2 py-2 text-slate-600">
                        {categoryMap[row.category]?.name ?? row.category}
                      </td>
                      <td className="px-2 py-2 tabular-nums">{formatNumber(row.total)}</td>
                      {locations.map((l) => (
                        <td
                          key={l.id}
                          className={cn(
                            "px-2 py-2 tabular-nums",
                            row.lowAt.includes(l.id) && "text-amber-700 font-medium",
                          )}
                        >
                          {formatNumber(row.stock[l.id])}
                        </td>
                      ))}
                      <td className="px-2 py-2">
                        {row.lowAt.length > 0 && (
                          <span className="ml-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-700">
                            کم‌موجودی
                          </span>
                        )}
                        {row.noMovement && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                            بدون حرکت
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 print:hidden">
              <Link href="/analytics/ops/warehouse?tab=stock&low=1" className="text-xs font-medium text-teal-700 hover:underline">
                اقدام روی موجودی کم در عملیات انبار →
              </Link>
            </div>
          </Panel>
        </div>
      )}

      {tab === "movement" && (
        <div className="space-y-4">
          <SectionPanel title="خلاصه گردش" description="انتقال‌های باز و تعدیل‌های دوره" icon={ArrowLeftRight}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <AnalyticsKpiCard title="انتقال باز" value={formatNumber(data.movementSummary.transferOpen)} icon={ArrowLeftRight} accent="blue" />
              <AnalyticsKpiCard title="ارزش انتقال باز" value={formatMoney(data.movementSummary.transferValue, false)} icon={Package} accent="teal" />
              <AnalyticsKpiCard title="تعدیل افزایش" value={formatMoney(data.movementSummary.adjustIn, false)} icon={Boxes} accent="teal" />
              <AnalyticsKpiCard title="تعدیل کاهش" value={formatMoney(data.movementSummary.adjustOut, false)} icon={Boxes} accent="rose" />
              <AnalyticsKpiCard title="خالص تعدیل" value={formatMoney(data.movementSummary.adjustNet, false)} icon={ArrowLeftRight} accent="amber" />
            </div>
          </SectionPanel>

          <div className="grid gap-4 xl:grid-cols-2">
            <Panel
              title="انتقال‌های باز"
              action={
                <Link href="/stock-transfers" className="text-xs text-teal-700 hover:underline">
                  همه انتقال‌ها
                </Link>
              }
            >
              {data.openTransfers.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">انتقال بازی نیست</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-xs">
                    <thead className="border-b border-slate-100 text-slate-500">
                      <tr>
                        <th className="px-2 py-2 text-right font-medium">مرجع</th>
                        <th className="px-2 py-2 text-right font-medium">از</th>
                        <th className="px-2 py-2 text-right font-medium">به</th>
                        <th className="px-2 py-2 text-right font-medium">وضعیت</th>
                        <th className="px-2 py-2 text-right font-medium">مقدار</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.openTransfers.map((t) => (
                        <tr key={t.id} className="border-t border-slate-50">
                          <td className="px-2 py-2 font-mono">{t.refNo}</td>
                          <td className="px-2 py-2">{getLocationName(t.fromLocationId).replace("شعبه ", "")}</td>
                          <td className="px-2 py-2">{getLocationName(t.toLocationId).replace("شعبه ", "")}</td>
                          <td className="px-2 py-2">{stockTransferStatusLabels[t.status]}</td>
                          <td className="px-2 py-2 tabular-nums">{formatMoney(t.approximateValue, false)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <Panel
              title="تعدیل‌های دوره"
              action={
                <Link href="/stock-adjustments" className="text-xs text-teal-700 hover:underline">
                  همه تعدیل‌ها
                </Link>
              }
            >
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs">
                  <thead className="border-b border-slate-100 text-slate-500">
                    <tr>
                      <th className="px-2 py-2 text-right font-medium">مرجع</th>
                      <th className="px-2 py-2 text-right font-medium">محل</th>
                      <th className="px-2 py-2 text-right font-medium">علت</th>
                      <th className="px-2 py-2 text-right font-medium">نوع</th>
                      <th className="px-2 py-2 text-right font-medium">مبلغ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.periodAdjustments.map((a) => (
                      <tr key={a.id} className="border-t border-slate-50">
                        <td className="px-2 py-2 font-mono">{a.refNo}</td>
                        <td className="px-2 py-2">{getLocationName(a.locationId).replace("شعبه ", "")}</td>
                        <td className="px-2 py-2">{stockAdjustmentReasonLabels[a.reason]}</td>
                        <td className={cn("px-2 py-2", a.type === "decrease" ? "text-rose-600" : "text-emerald-600")}>
                          {a.type === "decrease" ? "کاهش" : "افزایش"}
                        </td>
                        <td className="px-2 py-2 tabular-nums">{formatMoney(a.approximateValue, false)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>

          <div className="print:hidden">
            <Link href="/analytics/ops/warehouse" className="text-xs font-medium text-teal-700 hover:underline">
              ثبت تعدیل / انتقال در عملیات انبار →
            </Link>
          </div>
        </div>
      )}

      {tab === "inventory" && (
        <div className="space-y-4">
          <SectionPanel title="وضعیت انبارگردانی" description="دوره‌های باز، مغایرت و پیشرفت شمارش" icon={ClipboardList}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <AnalyticsKpiCard title="دوره باز" value={formatNumber(data.inventorySummary.openPeriods)} icon={ClipboardList} accent="amber" />
              <AnalyticsKpiCard title="تأیید‌شده" value={formatNumber(data.inventorySummary.approved)} icon={ClipboardList} accent="teal" />
              <AnalyticsKpiCard title="مغایرت تعدادی" value={formatNumber(data.inventorySummary.absVarianceQty)} icon={Package} accent="rose" />
              <AnalyticsKpiCard title="مغایرت ریالی" value={formatMoney(data.inventorySummary.absVarianceValue, false)} icon={Boxes} accent="rose" />
              <AnalyticsKpiCard title="پیشرفت شمارش" value={`${formatNumber(data.inventorySummary.progressPct)}٪`} icon={CalendarDays} accent="blue" />
            </div>
          </SectionPanel>

          <Panel
            title="دوره‌های انبارگردانی"
            action={
              <Link href="/inventory" className="text-xs text-teal-700 hover:underline">
                مدیریت دوره‌ها
              </Link>
            }
          >
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="border-b border-slate-100 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">مرجع</th>
                    <th className="px-3 py-2 text-right font-medium">محل</th>
                    <th className="px-3 py-2 text-right font-medium">شروع</th>
                    <th className="px-3 py-2 text-right font-medium">اقلام</th>
                    <th className="px-3 py-2 text-right font-medium">مغایرت</th>
                    <th className="px-3 py-2 text-right font-medium">کسری</th>
                    <th className="px-3 py-2 text-right font-medium">اضافی</th>
                    <th className="px-3 py-2 text-right font-medium">پیشرفت</th>
                    <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {data.inventoryPeriods.map((p) => (
                    <tr key={p.id} className="border-t border-slate-50 hover:bg-slate-50/80">
                      <td className="px-3 py-2">
                        <Link href={p.href} className="font-mono text-teal-700 hover:underline">
                          {p.refNo}
                        </Link>
                      </td>
                      <td className="px-3 py-2">{p.location}</td>
                      <td className="px-3 py-2 tabular-nums text-xs">{formatJalaliShort(p.startedAt)}</td>
                      <td className="px-3 py-2 tabular-nums">{formatNumber(p.itemCount)}</td>
                      <td className="px-3 py-2 tabular-nums">{formatNumber(p.varianceCount)}</td>
                      <td className="px-3 py-2 tabular-nums text-rose-600">{formatMoney(p.shortageValue, false)}</td>
                      <td className="px-3 py-2 tabular-nums text-emerald-600">{formatMoney(p.surplusValue, false)}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-teal-600"
                              style={{ width: `${p.progressPct}%` }}
                            />
                          </div>
                          <span className="text-xs tabular-nums">{formatNumber(p.progressPct)}٪</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-xs">{p.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-6 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg print:hidden">
          {toast}
        </div>
      )}
    </div>
  );
}
