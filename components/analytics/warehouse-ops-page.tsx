"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Boxes,
  Building2,
  ClipboardList,
  FileDown,
  Package,
  Plus,
  Printer,
  Search,
  SlidersHorizontal,
  Truck,
  Warehouse,
} from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { Panel } from "@/components/ui/panel";
import { brandMap, categoryMap } from "@/lib/data/catalog";
import {
  inventoryLedger,
  ledgerReasonLabels,
  type InventoryLedgerRow,
  type LedgerReason,
} from "@/lib/data/analytics/inventory-ledger";
import {
  DELIVERY_SLOTS,
  type DeliverySlotId,
} from "@/lib/data/analytics/shipping-week";
import { getPickingFor } from "@/lib/analytics/build-warehouse-report";
import {
  getCountStats,
  inventoryCounts,
  inventoryCountStatusLabels,
} from "@/lib/data/inventory";
import { getLocationName, locations } from "@/lib/data/locations";
import { getProductTotalStock, products } from "@/lib/data/products";
import {
  stockAdjustmentReasonLabels,
  stockAdjustmentTypeLabels,
  stockAdjustments,
} from "@/lib/data/stock-adjustments";
import {
  stockTransferStatusLabels,
  stockTransfers,
} from "@/lib/data/stock-transfers";
import type { LocationId } from "@/lib/types";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";
import { useWorkspace } from "@/lib/workspace/context";
import { cn } from "@/lib/utils/cn";

type TabId =
  | "stock"
  | "ledger"
  | "transfers"
  | "adjustments"
  | "counts"
  | "picking"
  | "locations";

const TABS: Array<{ id: TabId; label: string; icon?: typeof Boxes }> = [
  { id: "stock", label: "موجودی لحظه‌ای", icon: Boxes },
  { id: "ledger", label: "گردش موجودی", icon: SlidersHorizontal },
  { id: "transfers", label: "انتقال", icon: ArrowLeftRight },
  { id: "adjustments", label: "تعدیل", icon: Package },
  { id: "counts", label: "انبارگردانی", icon: ClipboardList },
  { id: "picking", label: "برداشت", icon: Truck },
  { id: "locations", label: "انبارها", icon: Building2 },
];

const TODAY = "2026-08-02";

function Toolbar({
  query,
  onQuery,
  placeholder = "جستجو…",
  children,
}: {
  query: string;
  onQuery: (v: string) => void;
  placeholder?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <div className="relative min-w-[200px] flex-1">
        <Search className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
          className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-8 pl-3 text-sm"
        />
      </div>
      {children}
    </div>
  );
}

function isTabId(value: string | null): value is TabId {
  return (
    value === "stock" ||
    value === "ledger" ||
    value === "transfers" ||
    value === "adjustments" ||
    value === "counts" ||
    value === "picking" ||
    value === "locations"
  );
}

export function WarehouseOpsPage() {
  const workspace = useWorkspace();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");
  const [tab, setTab] = useState<TabId>(
    isTabId(initialTab) ? initialTab : "stock",
  );
  const [query, setQuery] = useState("");
  const [locationId, setLocationId] = useState<LocationId | "all">(
    workspace.locationId === "all" ? "all" : workspace.locationId,
  );
  const [lowOnly, setLowOnly] = useState(
    searchParams.get("low") === "1" || searchParams.get("low") === "true",
  );
  const [reasonFilter, setReasonFilter] = useState<LedgerReason | "all">("all");
  const [ledger, setLedger] = useState(inventoryLedger);
  const [toast, setToast] = useState<string | null>(null);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustDraft, setAdjustDraft] = useState({
    productId: products[0]?.id ?? "",
    locationId: "LOC-VN" as LocationId,
    delta: "-5",
    reason: "adjustment" as LedgerReason,
    note: "",
  });
  const [pickingSlot, setPickingSlot] = useState<DeliverySlotId>("s15");
  const [picked, setPicked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const nextTab = searchParams.get("tab");
    if (isTabId(nextTab)) setTab(nextTab);
    const low = searchParams.get("low");
    if (low === "1" || low === "true") {
      setLowOnly(true);
      if (!isTabId(nextTab)) setTab("stock");
    }
  }, [searchParams]);

  useEffect(() => {
    setLocationId(workspace.locationId === "all" ? "all" : workspace.locationId);
  }, [workspace.locationId]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const onTabChange = (id: TabId) => {
    setTab(id);
    setQuery("");
  };

  const syncLocation = (value: LocationId | "all") => {
    setLocationId(value);
    workspace.setLocationId(value);
  };

  const stockRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .map((p) => {
        const total = getProductTotalStock(p);
        const locQty =
          locationId === "all" ? total : (p.stock[locationId] ?? 0);
        const threshold = Math.max(2, Math.round(p.minStock * 0.25));
        const isLow =
          locationId === "all"
            ? total < p.minStock
            : locQty <= threshold;
        return {
          id: p.id,
          sku: p.sku,
          name: p.name,
          brand: brandMap[p.brandId]?.name ?? "",
          category: categoryMap[p.categoryId]?.name ?? "",
          stock: p.stock,
          total,
          locQty,
          isLow,
          value: locQty * p.purchasePrice,
        };
      })
      .filter((r) => {
        if (lowOnly && !r.isLow) return false;
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          r.sku.toLowerCase().includes(q) ||
          r.brand.includes(query)
        );
      });
  }, [query, locationId, lowOnly]);

  const filteredLedger = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ledger.filter((row) => {
      if (locationId !== "all" && row.locationId !== locationId) return false;
      if (reasonFilter !== "all" && row.reason !== reasonFilter) return false;
      if (!q) return true;
      return (
        row.productName.toLowerCase().includes(q) ||
        row.sku.toLowerCase().includes(q) ||
        row.user.includes(query) ||
        (row.note ?? "").includes(query)
      );
    });
  }, [ledger, query, locationId, reasonFilter]);

  const filteredTransfers = useMemo(() => {
    const q = query.trim();
    return stockTransfers.filter((t) => {
      if (
        locationId !== "all" &&
        t.fromLocationId !== locationId &&
        t.toLocationId !== locationId
      )
        return false;
      if (!q) return true;
      return (
        t.refNo.includes(q) ||
        t.createdBy.includes(q) ||
        (t.note ?? "").includes(q)
      );
    });
  }, [query, locationId]);

  const filteredAdjustments = useMemo(() => {
    const q = query.trim();
    return stockAdjustments.filter((a) => {
      if (locationId !== "all" && a.locationId !== locationId) return false;
      if (!q) return true;
      return (
        a.refNo.includes(q) ||
        a.createdBy.includes(q) ||
        stockAdjustmentReasonLabels[a.reason].includes(q)
      );
    });
  }, [query, locationId]);

  const filteredCounts = useMemo(() => {
    const q = query.trim();
    return inventoryCounts.filter((c) => {
      if (locationId !== "all" && c.locationId !== locationId) return false;
      if (!q) return true;
      return c.refNo.includes(q) || c.createdBy.includes(q);
    });
  }, [query, locationId]);

  const baskets = useMemo(
    () =>
      getPickingFor(
        "2026-08-01",
        TODAY,
        pickingSlot,
        locationId === "all" ? "all" : locationId,
      ),
    [pickingSlot, locationId],
  );

  const submitAdjustment = () => {
    const product = products.find((p) => p.id === adjustDraft.productId);
    if (!product) return;
    const delta = Number(adjustDraft.delta) || 0;
    const before = product.stock[adjustDraft.locationId] ?? 0;
    const after = Math.max(0, before + delta);
    const row: InventoryLedgerRow = {
      id: `led-new-${Date.now()}`,
      date: `${TODAY}T${new Date().toISOString().slice(11, 19)}`,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      locationId: adjustDraft.locationId,
      before,
      delta,
      after,
      reason: adjustDraft.reason,
      note: adjustDraft.note || "ثبت از عملیات انبار",
      user: "شما (دمو)",
    };
    setLedger((prev) => [row, ...prev]);
    setAdjustOpen(false);
    showToast("تعدیل موجودی در گردش ثبت شد (دمو)");
    setTab("ledger");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · انبار"
        description="موجودی، گردش، انتقال، تعدیل، انبارگردانی و برداشت امروز"
        actions={
          <>
            <HeaderButton
              href="/analytics/reports/warehouse"
              variant="secondary"
            >
              گزارش انبار
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() =>
                showToast(
                  `خروجی اکسل «${TABS.find((t) => t.id === tab)?.label}» شروع شد`,
                )
              }
            >
              <FileDown className="ml-1.5 size-4" />
              خروجی
            </HeaderButton>
            {(tab === "ledger" || tab === "adjustments" || tab === "stock") && (
              <HeaderButton
                onClick={() => {
                  setAdjustDraft({
                    productId: products[0]?.id ?? "",
                    locationId:
                      locationId === "all" ? "LOC-VN" : locationId,
                    delta: "-5",
                    reason: "adjustment",
                    note: "",
                  });
                  setAdjustOpen(true);
                }}
              >
                <Plus className="ml-1.5 size-4" />
                ثبت تعدیل
              </HeaderButton>
            )}
            {tab === "transfers" && (
              <HeaderButton href="/stock-transfers/create">
                <Plus className="ml-1.5 size-4" />
                انتقال جدید
              </HeaderButton>
            )}
            {tab === "counts" && (
              <HeaderButton href="/inventory">
                <ClipboardList className="ml-1.5 size-4" />
                دوره‌ها
              </HeaderButton>
            )}
            {tab === "picking" && (
              <HeaderButton variant="secondary" onClick={() => window.print()}>
                <Printer className="ml-1.5 size-4" />
                چاپ
              </HeaderButton>
            )}
          </>
        }
      />

      <OpsTabs tabs={TABS} value={tab} onChange={onTabChange} />

      {tab !== "locations" && tab !== "picking" && (
        <Panel title="فیلتر محل" bodyClassName="flex flex-wrap gap-2">
          <select
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            value={locationId}
            onChange={(e) =>
              syncLocation(e.target.value as LocationId | "all")
            }
          >
            <option value="all">همه محل‌ها</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          {tab === "stock" && (
            <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={lowOnly}
                onChange={(e) => setLowOnly(e.target.checked)}
              />
              فقط موجودی کم
            </label>
          )}
          {tab === "ledger" && (
            <select
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              value={reasonFilter}
              onChange={(e) =>
                setReasonFilter(e.target.value as LedgerReason | "all")
              }
            >
              <option value="all">همه علل</option>
              {(Object.keys(ledgerReasonLabels) as LedgerReason[]).map(
                (key) => (
                  <option key={key} value={key}>
                    {ledgerReasonLabels[key]}
                  </option>
                ),
              )}
            </select>
          )}
        </Panel>
      )}

      {tab === "stock" && (
        <Panel
          title="موجودی لحظه‌ای"
          description={`${formatNumber(stockRows.length)} کالا · سناریو: انبار مرکزی → شعبه → فروش`}
          action={
            <Link
              href="/analytics/reports/warehouse"
              className="text-xs text-teal-700 hover:underline"
            >
              گزارش انبار
            </Link>
          }
        >
          <Toolbar query={query} onQuery={setQuery} placeholder="نام یا SKU…" />
          {stockRows.length === 0 ? (
            <EmptyState
              title="کالایی با این فیلتر نیست"
              description={
                lowOnly
                  ? "با فیلتر «فقط موجودی کم» موردی یافت نشد. فیلتر یا شعبه هدر را تغییر دهید."
                  : "جستجو یا شعبه را تغییر دهید."
              }
              action={
                lowOnly ? (
                  <button
                    type="button"
                    className="text-xs font-medium text-teal-700 hover:underline"
                    onClick={() => setLowOnly(false)}
                  >
                    نمایش همه موجودی‌ها
                  </button>
                ) : undefined
              }
            />
          ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead className="border-b border-slate-100 text-slate-500">
                <tr>
                  <th className="px-2 py-2 text-right font-medium">SKU</th>
                  <th className="px-2 py-2 text-right font-medium">نام</th>
                  <th className="px-2 py-2 text-right font-medium">دسته</th>
                  {locations.map((l) => (
                    <th key={l.id} className="px-2 py-2 text-right font-medium">
                      {l.name
                        .replace("شعبه ", "")
                        .replace("فروشگاه ", "")
                        .replace("انبار ", "")
                        .slice(0, 6)}
                    </th>
                  ))}
                  <th className="px-2 py-2 text-right font-medium">کل</th>
                  <th className="px-2 py-2 text-right font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {stockRows.slice(0, 40).map((r) => (
                  <tr key={r.id} className="border-t border-slate-50">
                    <td className="px-2 py-2 font-mono">{r.sku}</td>
                    <td className="max-w-[140px] truncate px-2 py-2 font-medium">
                      {r.name}
                    </td>
                    <td className="px-2 py-2 text-slate-600">{r.category}</td>
                    {locations.map((l) => (
                      <td
                        key={l.id}
                        className={cn(
                          "px-2 py-2 tabular-nums",
                          locationId !== "all" &&
                            locationId === l.id &&
                            "bg-teal-50/60 font-medium",
                        )}
                      >
                        {formatNumber(r.stock[l.id])}
                      </td>
                    ))}
                    <td className="px-2 py-2 tabular-nums font-medium">
                      {formatNumber(r.total)}
                    </td>
                    <td className="px-2 py-2">
                      {r.isLow ? (
                        <Badge variant="warning">کم‌موجودی</Badge>
                      ) : (
                        <Badge variant="success">کافی</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </Panel>
      )}

      {tab === "ledger" && (
        <Panel
          title="گردش موجودی"
          description={`${formatNumber(filteredLedger.length)} حرکت · علل شونیز + شعبه‌ای`}
        >
          <Toolbar query={query} onQuery={setQuery} placeholder="کالا، کاربر، یادداشت…" />
          {filteredLedger.length === 0 ? (
            <EmptyState
              title="گردشی یافت نشد"
              description="فیلتر شعبه یا علت را تغییر دهید."
            />
          ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead className="border-b border-slate-100 text-slate-500">
                <tr>
                  <th className="px-2 py-2 text-right font-medium">تاریخ</th>
                  <th className="px-2 py-2 text-right font-medium">محصول</th>
                  <th className="px-2 py-2 text-right font-medium">SKU</th>
                  <th className="px-2 py-2 text-right font-medium">محل</th>
                  <th className="px-2 py-2 text-right font-medium">قبل</th>
                  <th className="px-2 py-2 text-right font-medium">تغییر</th>
                  <th className="px-2 py-2 text-right font-medium">بعد</th>
                  <th className="px-2 py-2 text-right font-medium">علت</th>
                  <th className="px-2 py-2 text-right font-medium">کاربر</th>
                  <th className="px-2 py-2 text-right font-medium">یادداشت</th>
                </tr>
              </thead>
              <tbody>
                {filteredLedger.slice(0, 60).map((row) => (
                  <tr key={row.id} className="border-t border-slate-50">
                    <td className="px-2 py-2 tabular-nums whitespace-nowrap">
                      {formatJalaliShort(row.date)}
                    </td>
                    <td className="max-w-[130px] truncate px-2 py-2">
                      {row.productName}
                    </td>
                    <td className="px-2 py-2 font-mono">{row.sku}</td>
                    <td className="px-2 py-2 text-slate-600">
                      {getLocationName(row.locationId)
                        .replace("شعبه ", "")
                        .replace("فروشگاه ", "")}
                    </td>
                    <td className="px-2 py-2 tabular-nums">
                      {formatNumber(row.before)}
                    </td>
                    <td
                      className={cn(
                        "px-2 py-2 tabular-nums font-medium",
                        row.delta < 0 ? "text-rose-600" : "text-emerald-600",
                      )}
                    >
                      {row.delta > 0 ? "+" : ""}
                      {formatNumber(row.delta)}
                    </td>
                    <td className="px-2 py-2 tabular-nums">
                      {formatNumber(row.after)}
                    </td>
                    <td className="px-2 py-2">
                      <Badge variant="muted">
                        {ledgerReasonLabels[row.reason]}
                      </Badge>
                    </td>
                    <td className="px-2 py-2 text-slate-600">{row.user}</td>
                    <td className="max-w-[120px] truncate px-2 py-2 text-slate-500">
                      {row.note ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </Panel>
      )}

      {tab === "transfers" && (
        <Panel
          title="انتقال موجودی"
          description={`${formatNumber(filteredTransfers.length)} حواله`}
          action={
            <Link
              href="/stock-transfers"
              className="text-xs text-teal-700 hover:underline"
            >
              صفحه کامل انتقال‌ها
            </Link>
          }
        >
          <Toolbar query={query} onQuery={setQuery} />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">مرجع</th>
                  <th className="px-3 py-2 text-right font-medium">از</th>
                  <th className="px-3 py-2 text-right font-medium">به</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">تعداد</th>
                  <th className="px-3 py-2 text-right font-medium">ارزش</th>
                  <th className="px-3 py-2 text-right font-medium">مسئول</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransfers.map((t) => (
                  <tr key={t.id} className="border-t border-slate-50">
                    <td className="px-3 py-2 font-mono text-xs">{t.refNo}</td>
                    <td className="px-3 py-2">
                      {getLocationName(t.fromLocationId)}
                    </td>
                    <td className="px-3 py-2">
                      {getLocationName(t.toLocationId)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge
                        variant={
                          t.status === "received"
                            ? "success"
                            : t.status === "in_transit"
                              ? "info"
                              : t.status === "cancelled"
                                ? "danger"
                                : "warning"
                        }
                      >
                        {stockTransferStatusLabels[t.status]}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatNumber(t.totalQuantity)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatMoney(t.approximateValue, false)}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{t.createdBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            نمونه سناریو:{" "}
            <span className="font-medium text-slate-700">
              انبار مرکزی → شعبه ونک (TR-1405-018)
            </span>{" "}
            سپس فروش POS و ثبت تعدیل در گردش.
          </p>
        </Panel>
      )}

      {tab === "adjustments" && (
        <Panel
          title="تعدیل موجودی"
          description={`${formatNumber(filteredAdjustments.length)} سند`}
          action={
            <div className="flex gap-3">
              <Link
                href="/stock-adjustments"
                className="text-xs text-teal-700 hover:underline"
              >
                صفحه تعدیل‌ها
              </Link>
              <Link
                href="/stock-adjustments/create"
                className="text-xs text-teal-700 hover:underline"
              >
                افزودن
              </Link>
            </div>
          }
        >
          <Toolbar query={query} onQuery={setQuery} />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">مرجع</th>
                  <th className="px-3 py-2 text-right font-medium">محل</th>
                  <th className="px-3 py-2 text-right font-medium">نوع</th>
                  <th className="px-3 py-2 text-right font-medium">علت</th>
                  <th className="px-3 py-2 text-right font-medium">مقدار</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdjustments.map((a) => (
                  <tr key={a.id} className="border-t border-slate-50">
                    <td className="px-3 py-2 font-mono text-xs">{a.refNo}</td>
                    <td className="px-3 py-2">
                      {getLocationName(a.locationId)}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-2",
                        a.type === "decrease"
                          ? "text-rose-600"
                          : "text-emerald-600",
                      )}
                    >
                      {stockAdjustmentTypeLabels[a.type]}
                    </td>
                    <td className="px-3 py-2">
                      {stockAdjustmentReasonLabels[a.reason]}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatMoney(a.approximateValue, false)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge
                        variant={
                          a.status === "completed" ? "success" : "warning"
                        }
                      >
                        {a.status === "completed"
                          ? "تأیید‌شده"
                          : "در انتظار"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "counts" && (
        <Panel
          title="انبارگردانی"
          description={`${formatNumber(filteredCounts.length)} دوره`}
          action={
            <Link
              href="/inventory"
              className="text-xs text-teal-700 hover:underline"
            >
              مدیریت دوره‌ها
            </Link>
          }
        >
          <Toolbar query={query} onQuery={setQuery} />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">مرجع</th>
                  <th className="px-3 py-2 text-right font-medium">محل</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">اقلام</th>
                  <th className="px-3 py-2 text-right font-medium">مغایرت</th>
                  <th className="px-3 py-2 text-right font-medium">کسری</th>
                  <th className="px-3 py-2 text-right font-medium">مسئول</th>
                </tr>
              </thead>
              <tbody>
                {filteredCounts.map((c) => {
                  const stats = getCountStats(c);
                  return (
                    <tr key={c.id} className="border-t border-slate-50">
                      <td className="px-3 py-2">
                        <Link
                          href={`/inventory/${c.id}`}
                          className="font-mono text-xs text-teal-700 hover:underline"
                        >
                          {c.refNo}
                        </Link>
                      </td>
                      <td className="px-3 py-2">
                        {getLocationName(c.locationId)}
                      </td>
                      <td className="px-3 py-2">
                        <Badge variant="info">
                          {inventoryCountStatusLabels[c.status]}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        {formatNumber(c.itemCount)}
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        {formatNumber(c.varianceCount)}
                      </td>
                      <td className="px-3 py-2 tabular-nums text-rose-600">
                        {formatMoney(stats.shortageValue, false)}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {c.createdBy}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "picking" && (
        <SectionPicking
          pickingSlot={pickingSlot}
          setPickingSlot={setPickingSlot}
          baskets={baskets}
          picked={picked}
          setPicked={setPicked}
          locationId={locationId}
          syncLocation={syncLocation}
          showToast={showToast}
        />
      )}

      {tab === "locations" && (
        <Panel
          title="انبارها و محل‌های کسب‌وکار"
          description="نمایش غنی محل‌ها"
          action={
            <Link
              href="/business-location"
              className="text-xs text-teal-700 hover:underline"
            >
              تنظیمات محل‌ها
            </Link>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {locations.map((loc) => {
              const units = products.reduce(
                (s, p) => s + (p.stock[loc.id] ?? 0),
                0,
              );
              const value = products.reduce(
                (s, p) => s + (p.stock[loc.id] ?? 0) * p.purchasePrice,
                0,
              );
              const skuCount = products.filter(
                (p) => (p.stock[loc.id] ?? 0) > 0,
              ).length;
              return (
                <div
                  key={loc.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                      <Warehouse className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{loc.name}</p>
                      <p className="text-xs text-slate-500">
                        {loc.city} ·{" "}
                        {loc.type === "warehouse"
                          ? "انبار"
                          : loc.type === "online"
                            ? "آنلاین"
                            : "فروشگاه حضوری"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-slate-50 py-2">
                      <p className="text-[10px] text-slate-500">SKU</p>
                      <p className="text-sm font-semibold tabular-nums">
                        {formatNumber(skuCount)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 py-2">
                      <p className="text-[10px] text-slate-500">واحد</p>
                      <p className="text-sm font-semibold tabular-nums">
                        {formatNumber(units)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 py-2">
                      <p className="text-[10px] text-slate-500">ارزش</p>
                      <p className="text-sm font-semibold tabular-nums">
                        {formatNumber(Math.round(value / 1_000_000))}م
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      <Modal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        title="ثبت تعدیل موجودی"
      >
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">کالا</span>
            <select
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={adjustDraft.productId}
              onChange={(e) =>
                setAdjustDraft((d) => ({ ...d, productId: e.target.value }))
              }
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">محل</span>
            <select
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={adjustDraft.locationId}
              onChange={(e) =>
                setAdjustDraft((d) => ({
                  ...d,
                  locationId: e.target.value as LocationId,
                }))
              }
            >
              {locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">تغییر (±)</span>
              <input
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                value={adjustDraft.delta}
                onChange={(e) =>
                  setAdjustDraft((d) => ({ ...d, delta: e.target.value }))
                }
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">علت</span>
              <select
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                value={adjustDraft.reason}
                onChange={(e) =>
                  setAdjustDraft((d) => ({
                    ...d,
                    reason: e.target.value as LedgerReason,
                  }))
                }
              >
                {(Object.keys(ledgerReasonLabels) as LedgerReason[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {ledgerReasonLabels[key]}
                    </option>
                  ),
                )}
              </select>
            </label>
          </div>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">یادداشت</span>
            <input
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={adjustDraft.note}
              onChange={(e) =>
                setAdjustDraft((d) => ({ ...d, note: e.target.value }))
              }
              placeholder="اختیاری"
            />
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="h-9 rounded-lg border border-slate-200 px-3 text-sm"
              onClick={() => setAdjustOpen(false)}
            >
              انصراف
            </button>
            <button
              type="button"
              className="h-9 rounded-lg bg-teal-700 px-3 text-sm text-white"
              onClick={submitAdjustment}
            >
              ثبت در گردش
            </button>
          </div>
        </div>
      </Modal>

      {toast && (
        <div className="fixed bottom-6 left-6 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg print:hidden">
          {toast}
        </div>
      )}
    </div>
  );
}

function SectionPicking({
  pickingSlot,
  setPickingSlot,
  baskets,
  picked,
  setPicked,
  locationId,
  syncLocation,
  showToast,
}: {
  pickingSlot: DeliverySlotId;
  setPickingSlot: (s: DeliverySlotId) => void;
  baskets: ReturnType<typeof getPickingFor>;
  picked: Record<string, boolean>;
  setPicked: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  locationId: LocationId | "all";
  syncLocation: (v: LocationId | "all") => void;
  showToast: (msg: string) => void;
}) {
  return (
    <Panel
      title="برداشت عملیاتی — امروز"
      description={`تاریخ دمو ${formatJalaliShort(TODAY)} · سبدهای بازه انتخاب‌شده`}
      className="print:border-0 print:shadow-none"
    >
      <div className="mb-3 flex flex-wrap gap-2 print:hidden">
        <select
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          value={locationId}
          onChange={(e) =>
            syncLocation(e.target.value as LocationId | "all")
          }
        >
          <option value="all">همه fulfillment</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
        {DELIVERY_SLOTS.map((slot) => (
          <button
            key={slot.id}
            type="button"
            onClick={() => setPickingSlot(slot.id)}
            className={cn(
              "h-9 rounded-lg border px-3 text-xs",
              pickingSlot === slot.id
                ? "border-teal-600 bg-teal-50 text-teal-800"
                : "border-slate-200 bg-white text-slate-600",
            )}
          >
            {slot.label}
          </button>
        ))}
      </div>

      <div className="mb-4 hidden text-center print:block">
        <h2 className="text-lg font-bold">برداشت انبار — آنلاین تحریر</h2>
        <p className="text-sm text-slate-600">
          {formatJalaliShort(TODAY)} ·{" "}
          {DELIVERY_SLOTS.find((s) => s.id === pickingSlot)?.label}
        </p>
      </div>

      {baskets.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          سبدی برای این بازه نیست
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 print:grid-cols-1">
          {baskets.map((basket) => {
            const done = picked[basket.orderId];
            return (
              <div
                key={basket.orderId}
                className={cn(
                  "rounded-xl border p-3 print:break-inside-avoid",
                  done
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-slate-200 bg-white",
                )}
              >
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
                  <div>
                    <p className="text-sm font-semibold">
                      سبد {basket.basketNo}
                    </p>
                    <p className="text-xs text-slate-500">
                      {basket.orderNo} · {basket.customer}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={cn(
                      "rounded-md px-2 py-1 text-[10px] font-medium print:hidden",
                      done
                        ? "bg-emerald-600 text-white"
                        : "bg-teal-700 text-white",
                    )}
                    onClick={() => {
                      setPicked((prev) => ({
                        ...prev,
                        [basket.orderId]: !prev[basket.orderId],
                      }));
                      showToast(
                        done
                          ? "برداشت لغو شد"
                          : `سبد ${basket.basketNo} برداشت شد (دمو)`,
                      );
                    }}
                  >
                    {done ? "برداشت‌شده" : "تأیید برداشت"}
                  </button>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {basket.lines.map((line) => (
                    <li
                      key={`${basket.orderId}-${line.sku}`}
                      className="flex justify-between gap-2 text-xs"
                    >
                      <span className="min-w-0 truncate">
                        <span className="font-mono text-slate-500">
                          {line.bin}
                        </span>{" "}
                        · {line.name}
                      </span>
                      <span className="tabular-nums font-medium">
                        ×{formatNumber(line.qty)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </Panel>
  );
}
