"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Boxes,
  CheckCheck,
  ClipboardList,
  Clock,
  MapPin,
  Package,
  PackageCheck,
  Printer,
  Truck,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { DEMO_TODAY } from "@/lib/data/home";
import { getLocationName } from "@/lib/data/locations";
import { getSaleLines, type SaleLine } from "@/lib/data/sale-lines";
import {
  carrierLabels,
  fulfillmentFlow,
  nextFulfillmentStage,
  shipmentStatusLabels,
  shipmentStatusVariant,
} from "@/lib/data/sale-extras";
import { useDemoStore } from "@/lib/demo/store";
import { useToast } from "@/lib/demo/toast";
import type { Shipment, ShipmentCarrier, ShipmentStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import { downloadCsv } from "@/lib/utils/export";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

/** سفارش چند روز است که در جریان است */
function ageInDays(date: string) {
  const day = 86_400_000;
  return Math.max(
    0,
    Math.round(
      (new Date(`${DEMO_TODAY}T23:59:59`).getTime() - new Date(date).getTime()) /
        day,
    ),
  );
}

const stageIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  queued: Clock,
  preparing: CheckCheck,
  picking: ClipboardList,
  packed: Boxes,
  shipped: Truck,
  delivered: PackageCheck,
};

export function FulfillmentBoard() {
  const store = useDemoStore();
  const toast = useToast();
  const { locationId } = useWorkspace();

  const [stage, setStage] = useState<ShipmentStatus>("queued");
  const [selected, setSelected] = useState<string[]>([]);
  const [detail, setDetail] = useState<Shipment | null>(null);
  const [pickingFor, setPickingFor] = useState<Shipment[] | null>(null);
  const [trackingDraft, setTrackingDraft] = useState("");

  const shipments = useMemo(
    () =>
      store.shipments.filter(
        (shipment) =>
          locationId === "all" ||
          shipment.fulfillmentLocationId === locationId,
      ),
    [store.shipments, locationId],
  );

  const byStage = useMemo(() => {
    const map = new Map<ShipmentStatus, Shipment[]>();
    for (const key of [...fulfillmentFlow, "returned" as ShipmentStatus]) {
      map.set(key, []);
    }
    for (const shipment of shipments) {
      map.get(shipment.status)?.push(shipment);
    }
    for (const list of map.values()) {
      list.sort((a, b) => (a.date < b.date ? -1 : 1));
    }
    return map;
  }, [shipments]);

  const rows = byStage.get(stage) ?? [];

  const openCount = shipments.filter(
    (shipment) => shipment.status !== "delivered" && shipment.status !== "returned",
  ).length;
  const lateCount = shipments.filter(
    (shipment) =>
      shipment.status !== "delivered" &&
      shipment.status !== "returned" &&
      ageInDays(shipment.date) >= 2,
  ).length;
  const shippedToday = shipments.filter(
    (shipment) =>
      shipment.status === "shipped" && shipment.date.startsWith(DEMO_TODAY),
  ).length;
  const openValue = shipments
    .filter((shipment) => shipment.status !== "delivered")
    .reduce((sum, shipment) => sum + shipment.amount, 0);

  const toggle = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );

  const advance = (ids: string[]) => {
    let moved = 0;
    let target: ShipmentStatus | null = null;
    for (const id of ids) {
      const shipment = shipments.find((item) => item.id === id);
      if (!shipment) continue;
      const next = nextFulfillmentStage(shipment.status);
      if (!next) continue;
      // کد رهگیری هنگام تحویل به پست ساخته می‌شود
      const patch: Partial<Shipment> =
        next === "shipped" && !shipment.trackingCode
          ? {
              status: next,
              trackingCode: `TR${Math.floor(Math.random() * 900_000_000) + 100_000_000}`,
            }
          : { status: next };
      store.updateShipment(id, patch);
      moved += 1;
      target = next;
    }
    setSelected([]);
    if (moved > 0 && target) {
      toast.success(
        `${formatNumber(moved)} سفارش به «${shipmentStatusLabels[target]}» رفت`,
        "وضعیت فاکتور فروش هم به‌روز شد",
      );
    }
  };

  const saleFor = (shipment: Shipment) =>
    store.sales.find((sale) => sale.invoiceNo === shipment.saleInvoiceNo);

  const linesFor = (shipment: Shipment): SaleLine[] => {
    const sale = saleFor(shipment);
    return sale ? getSaleLines(sale, store.products) : [];
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات سفارش آنلاین"
        description="از ثبت سفارش سایت تا تحویل به مشتری — تأیید، جمع‌آوری، بسته‌بندی و ارسال"
        actions={
          <>
            <HeaderButton
              variant="secondary"
              onClick={() =>
                downloadCsv(
                  `fulfillment-${stage}`,
                  ["سفارش", "فاکتور", "مشتری", "شهر", "مرحله", "پست", "مبلغ"],
                  rows.map((row) => [
                    row.orderNo,
                    row.saleInvoiceNo,
                    row.customer,
                    row.city,
                    shipmentStatusLabels[row.status],
                    carrierLabels[row.carrier],
                    row.amount,
                  ]),
                )
              }
            >
              خروجی CSV
            </HeaderButton>
            <HeaderButton href="/shipments" variant="secondary">
              محموله‌ها
            </HeaderButton>
            <HeaderButton href="/sells?channel=online">
              سفارش‌های آنلاین
            </HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="سفارش باز"
          value={formatNumber(openCount)}
          hint="هنوز به دست مشتری نرسیده"
          icon={Package}
          accent="teal"
        />
        <StatCard
          title="تأخیردار"
          value={formatNumber(lateCount)}
          hint="بیش از ۲ روز در جریان"
          icon={Clock}
          accent="rose"
        />
        <StatCard
          title="تحویل به پست امروز"
          value={formatNumber(shippedToday)}
          hint="محموله‌های خروجی امروز"
          icon={Truck}
          accent="blue"
        />
        <StatCard
          title="ارزش سفارش‌های باز"
          value={formatMoney(openValue)}
          hint="مبلغ در جریان"
          icon={Boxes}
          accent="amber"
        />
      </div>

      {/* ----------------------- نوار مراحل ----------------------- */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {fulfillmentFlow.map((key) => {
          const Icon = stageIcons[key] ?? Package;
          const count = byStage.get(key)?.length ?? 0;
          const active = stage === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setStage(key);
                setSelected([]);
              }}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-right transition",
                active
                  ? "border-teal-600 bg-teal-50 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300",
              )}
            >
              <span
                className={cn(
                  "inline-flex size-9 shrink-0 items-center justify-center rounded-lg",
                  active
                    ? "bg-teal-700 text-white"
                    : "bg-slate-100 text-slate-500",
                )}
              >
                <Icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium text-slate-700">
                  {shipmentStatusLabels[key]}
                </span>
                <span className="block text-sm font-bold tabular-nums text-slate-900">
                  {formatNumber(count)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <Panel
        title={`سفارش‌های مرحله «${shipmentStatusLabels[stage]}»`}
        description={
          stage === "queued"
            ? "سفارش‌های تازه سایت که هنوز تأیید نشده‌اند"
            : stage === "picking"
              ? "برگه پیکینگ بگیرید و کالاها را از قفسه جمع کنید"
              : stage === "shipped"
                ? "کد رهگیری برای مشتری پیامک شده است"
                : "برای رفتن به مرحله بعد، ردیف‌ها را انتخاب کنید"
        }
        bodyClassName="p-0"
        action={
          selected.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setPickingFor(
                    rows.filter((row) => selected.includes(row.id)),
                  );
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <Printer className="size-3.5" />
                برگه پیکینگ
              </button>
              <button
                type="button"
                onClick={() => advance(selected)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-teal-700 px-2.5 text-xs font-medium text-white hover:bg-teal-800"
              >
                <CheckCheck className="size-3.5" />
                مرحله بعد ({formatNumber(selected.length)})
              </button>
            </div>
          ) : null
        }
      >
        {rows.length === 0 ? (
          <EmptyState
            title="این مرحله خالی است"
            description="سفارشی در این مرحله نیست. مرحله دیگری را انتخاب کنید یا فیلتر محل را عوض کنید."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-right text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="w-10 px-3 py-2.5">
                    <input
                      type="checkbox"
                      checked={selected.length === rows.length}
                      onChange={(event) =>
                        setSelected(
                          event.target.checked ? rows.map((row) => row.id) : [],
                        )
                      }
                      aria-label="انتخاب همه"
                    />
                  </th>
                  <th className="px-3 py-2.5 font-medium">سفارش</th>
                  <th className="px-3 py-2.5 font-medium">مشتری</th>
                  <th className="px-3 py-2.5 font-medium">مقصد</th>
                  <th className="px-3 py-2.5 font-medium">روش ارسال</th>
                  <th className="px-3 py-2.5 font-medium">سن سفارش</th>
                  <th className="px-3 py-2.5 font-medium">مبلغ</th>
                  <th className="px-3 py-2.5 font-medium">اقدام</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => {
                  const age = ageInDays(row.date);
                  const late = age >= 2 && row.status !== "delivered";
                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        "hover:bg-slate-50/70",
                        selected.includes(row.id) && "bg-teal-50/50",
                      )}
                    >
                      <td className="px-3 py-2.5">
                        <input
                          type="checkbox"
                          checked={selected.includes(row.id)}
                          onChange={() => toggle(row.id)}
                          aria-label={`انتخاب ${row.orderNo}`}
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setDetail(row);
                            setTrackingDraft(row.trackingCode ?? "");
                          }}
                          className="font-medium text-teal-700 hover:underline"
                        >
                          {row.orderNo}
                        </button>
                        <div className="text-xs text-slate-500">
                          {row.saleInvoiceNo} · {formatJalaliShort(row.date)}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {row.customer}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3 text-slate-400" />
                          {row.city}
                        </span>
                        <div className="text-xs text-slate-400">
                          از {getLocationName(row.fulfillmentLocationId)}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {carrierLabels[row.carrier]}
                        {row.trackingCode && (
                          <div className="font-mono text-[11px] text-slate-400">
                            {row.trackingCode}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge variant={late ? "danger" : "muted"}>
                          {age === 0 ? "امروز" : `${formatNumber(age)} روز`}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                        {formatMoney(row.amount, false)}
                      </td>
                      <td className="px-3 py-2.5">
                        {nextFulfillmentStage(row.status) && (
                          <button
                            type="button"
                            onClick={() => advance([row.id])}
                            className="inline-flex h-8 items-center rounded-lg border border-teal-200 bg-teal-50 px-2.5 text-xs font-medium text-teal-700 hover:bg-teal-100"
                          >
                            {shipmentStatusLabels[nextFulfillmentStage(row.status)!]}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {/* --------------------------- جزئیات --------------------------- */}
      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? `سفارش ${detail.orderNo}` : ""}
        className="max-w-2xl"
      >
        {detail && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoRow
                icon={User}
                label="مشتری"
                value={detail.customer}
                extra={
                  <Link
                    href="/contacts"
                    className="text-xs text-teal-700 hover:underline"
                  >
                    پروندهٔ مشتری
                  </Link>
                }
              />
              <InfoRow
                icon={MapPin}
                label="مقصد"
                value={`${detail.city} — از ${getLocationName(detail.fulfillmentLocationId)}`}
              />
              <InfoRow
                icon={Truck}
                label="روش ارسال"
                value={carrierLabels[detail.carrier]}
              />
              <InfoRow
                icon={Clock}
                label="مرحله"
                value={shipmentStatusLabels[detail.status]}
                extra={
                  <Badge variant={shipmentStatusVariant[detail.status]}>
                    {formatJalaliShort(detail.date)}
                  </Badge>
                }
              />
            </div>

            <div className="rounded-xl border border-slate-200">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 font-medium">کالا</th>
                    <th className="px-3 py-2 font-medium">قفسه</th>
                    <th className="px-3 py-2 font-medium">تعداد</th>
                    <th className="px-3 py-2 font-medium">مبلغ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {linesFor(detail).map((line) => (
                    <tr key={line.productId}>
                      <td className="px-3 py-2">
                        <Link
                          href={`/products/${line.productId}`}
                          className="text-slate-800 hover:text-teal-700"
                        >
                          {line.name}
                        </Link>
                        <div className="font-mono text-[11px] text-slate-400">
                          {line.sku}
                        </div>
                      </td>
                      <td className="px-3 py-2 font-mono text-xs text-slate-500">
                        {line.shelf}
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        {formatNumber(line.quantity)}
                      </td>
                      <td className="px-3 py-2 tabular-nums text-slate-700">
                        {formatMoney(line.lineTotal, false)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-0 flex-1">
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  کد رهگیری
                </span>
                <input
                  value={trackingDraft}
                  onChange={(event) => setTrackingDraft(event.target.value)}
                  placeholder="مثلاً TR123456789"
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  store.updateShipment(detail.id, {
                    trackingCode: trackingDraft,
                  });
                  toast.success("کد رهگیری ثبت شد", "برای مشتری پیامک شد");
                  setDetail({ ...detail, trackingCode: trackingDraft });
                }}
                className="h-10 rounded-lg border border-slate-200 px-3 text-sm text-slate-700 hover:bg-slate-50"
              >
                ثبت
              </button>
              <button
                type="button"
                onClick={() => setPickingFor([detail])}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm text-slate-700 hover:bg-slate-50"
              >
                <Printer className="size-4" />
                برگه پیکینگ
              </button>
              {nextFulfillmentStage(detail.status) && (
                <button
                  type="button"
                  onClick={() => {
                    advance([detail.id]);
                    setDetail(null);
                  }}
                  className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  {shipmentStatusLabels[nextFulfillmentStage(detail.status)!]}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* ------------------------- برگه پیکینگ ------------------------- */}
      <Modal
        open={Boolean(pickingFor)}
        onClose={() => setPickingFor(null)}
        title="برگه جمع‌آوری کالا"
        className="max-w-2xl"
      >
        {pickingFor && (
          <div className="space-y-3">
            <div className="print-area space-y-4 bg-white p-2">
              <div className="text-center">
                <p className="text-base font-bold">
                  برگه پیکینگ — آنلاین تحریر
                </p>
                <p className="text-xs text-slate-500">
                  {formatJalaliShort(DEMO_TODAY)} ·{" "}
                  {formatNumber(pickingFor.length)} سفارش
                </p>
              </div>
              {pickingFor.map((shipment) => (
                <div
                  key={shipment.id}
                  className="rounded-lg border border-slate-300 p-3"
                >
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-semibold">{shipment.orderNo}</span>
                    <span className="text-slate-500">
                      {shipment.customer} · {shipment.city}
                    </span>
                  </div>
                  <table className="w-full text-right text-xs">
                    <thead className="border-b border-slate-300 text-slate-500">
                      <tr>
                        <th className="py-1 font-normal">قفسه</th>
                        <th className="py-1 font-normal">کالا</th>
                        <th className="py-1 font-normal">بارکد</th>
                        <th className="py-1 font-normal">تعداد</th>
                        <th className="py-1 font-normal">✓</th>
                      </tr>
                    </thead>
                    <tbody>
                      {linesFor(shipment).map((line) => (
                        <tr
                          key={line.productId}
                          className="border-b border-slate-100"
                        >
                          <td className="py-1.5 font-mono font-bold">
                            {line.shelf}
                          </td>
                          <td className="py-1.5">{line.name}</td>
                          <td className="py-1.5 font-mono text-slate-500">
                            {line.barcode}
                          </td>
                          <td className="py-1.5 tabular-nums">
                            {formatNumber(line.quantity)}
                          </td>
                          <td className="py-1.5">
                            <span className="inline-block size-3.5 border border-slate-400" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
            <div className="flex gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800"
              >
                <Printer className="size-4" />
                چاپ برگه
              </button>
              <button
                type="button"
                onClick={() => setPickingFor(null)}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm text-slate-600 hover:bg-slate-50"
              >
                بستن
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  extra,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-slate-200 px-3 py-2">
      <p className="flex items-center gap-1.5 text-xs text-slate-500">
        <Icon className="size-3.5" />
        {label}
      </p>
      <p className="mt-0.5 text-sm font-medium text-slate-800">{value}</p>
      {extra && <div className="mt-1">{extra}</div>}
    </div>
  );
}

export type { ShipmentCarrier };
