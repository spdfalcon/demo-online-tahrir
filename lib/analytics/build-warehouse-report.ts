import type { NamedValue, SeriesPoint } from "@/lib/analytics/types";
import {
  buildPickingBaskets,
  DELIVERY_SLOTS,
  getWeekDays,
  getWeekOrders,
  shippingOrderStatusColors,
  shippingOrderStatusLabels,
  type DeliverySlotId,
  type PickingBasket,
  type ShippingOrderStatus,
  type ShippingWeekOrder,
} from "@/lib/data/analytics/shipping-week";
import {
  getCountStats,
  inventoryCounts,
  inventoryCountStatusLabels,
} from "@/lib/data/inventory";
import { getLocationName, locations } from "@/lib/data/locations";
import {
  getProductTotalStock,
  products,
} from "@/lib/data/products";
import {
  stockAdjustmentReasonLabels,
  stockAdjustments,
} from "@/lib/data/stock-adjustments";
import {
  stockTransfers,
  stockTransferStatusLabels,
} from "@/lib/data/stock-transfers";
import type { LocationId } from "@/lib/types";

export type CalendarCell = {
  date: string;
  slotId: DeliverySlotId;
  count: number;
  capacity: number;
  loadPct: number;
};

export type WarehouseAnalyticsPayload = {
  weekStart: string;
  weekDays: string[];
  weekLabel: string;
  shippingKpis: {
    weekOrders: number;
    capacityPct: number;
    todayDelivered: number;
    todayPendingShip: number;
    processing: number;
    packaged: number;
    shipped: number;
    delivered: number;
    delayed: number;
    noSlot: number;
    units: number;
    capacityUsed: number;
    capacityTotal: number;
  };
  pipeline: SeriesPoint[];
  slotsChart: SeriesPoint[];
  cities: NamedValue[];
  calendar: CalendarCell[];
  orders: ShippingWeekOrder[];
  stockByLocation: Array<{
    locationId: LocationId;
    name: string;
    skuCount: number;
    units: number;
    value: number;
    lowStockSkus: number;
    zeroStockSkus: number;
  }>;
  stockRows: Array<{
    id: string;
    sku: string;
    name: string;
    category: string;
    stock: Record<LocationId, number>;
    total: number;
    value: number;
    lowAt: LocationId[];
    noMovement: boolean;
  }>;
  movementSummary: {
    transferOpen: number;
    transferValue: number;
    adjustIn: number;
    adjustOut: number;
    adjustNet: number;
  };
  openTransfers: typeof stockTransfers;
  periodAdjustments: typeof stockAdjustments;
  inventorySummary: {
    openPeriods: number;
    approved: number;
    absVarianceQty: number;
    absVarianceValue: number;
    progressPct: number;
  };
  inventoryPeriods: Array<{
    id: string;
    refNo: string;
    location: string;
    status: string;
    statusKey: string;
    startedAt: string;
    itemCount: number;
    varianceCount: number;
    shortageValue: number;
    surplusValue: number;
    progressPct: number;
    href: string;
  }>;
};

function jalaliWeekLabel(weekStart: string) {
  const end = getWeekDays(weekStart)[6]!;
  const fmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    month: "short",
    day: "numeric",
  });
  return `${fmt.format(new Date(`${weekStart}T12:00:00`))} — ${fmt.format(new Date(`${end}T12:00:00`))}`;
}

function filterOrders(
  orders: ShippingWeekOrder[],
  fulfillmentLocationId: LocationId | "all",
) {
  if (fulfillmentLocationId === "all") return orders;
  return orders.filter((o) => o.fulfillmentLocationId === fulfillmentLocationId);
}

export function buildWarehouseAnalyticsPayload(
  weekStart: string,
  fulfillmentLocationId: LocationId | "all" = "all",
): WarehouseAnalyticsPayload {
  const weekDays = getWeekDays(weekStart);
  const allOrders = filterOrders(getWeekOrders(weekStart), fulfillmentLocationId);
  const openDays = weekDays.slice(0, 6);
  const todayIso = "2026-08-02";

  const capacityTotal =
    openDays.length *
    DELIVERY_SLOTS.reduce((s, slot) => s + slot.capacity, 0);
  const withSlot = allOrders.filter((o) => o.slotId).length;
  const capacityUsed = withSlot;
  const capacityPct = Math.round((capacityUsed / Math.max(1, capacityTotal)) * 1000) / 10;

  const countStatus = (status: ShippingOrderStatus) =>
    allOrders.filter((o) => o.status === status).length;

  const todayOrders = allOrders.filter((o) => o.deliveryDate === todayIso);
  const todayDelivered = todayOrders.filter((o) => o.status === "delivered").length;
  const todayPendingShip = todayOrders.filter(
    (o) => o.status === "processing" || o.status === "packaged" || o.status === "shipped",
  ).length;

  const pipeline = openDays.map((date) => {
    const dayOrders = allOrders.filter((o) => o.deliveryDate === date);
    const label = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      weekday: "short",
      day: "numeric",
    }).format(new Date(`${date}T12:00:00`));
    return {
      label,
      processing: dayOrders.filter((o) => o.status === "processing").length,
      packaged: dayOrders.filter((o) => o.status === "packaged").length,
      shipped: dayOrders.filter((o) => o.status === "shipped").length,
      delivered: dayOrders.filter((o) => o.status === "delivered").length,
    };
  });

  const slotsChart = DELIVERY_SLOTS.map((slot) => ({
    name: slot.label,
    value: allOrders.filter((o) => o.slotId === slot.id).length,
    capacity: slot.capacity * openDays.length,
  }));

  const cityMap = new Map<string, number>();
  for (const o of allOrders) {
    cityMap.set(o.city, (cityMap.get(o.city) ?? 0) + 1);
  }
  const cityColors = ["#0f766e", "#2563eb", "#d97706", "#7c3aed", "#e11d48", "#0891b2", "#64748b"];
  const cities: NamedValue[] = [...cityMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], i) => ({
      name,
      value,
      color: cityColors[i % cityColors.length],
    }));

  const calendar: CalendarCell[] = [];
  for (const date of openDays) {
    for (const slot of DELIVERY_SLOTS) {
      const count = allOrders.filter(
        (o) => o.deliveryDate === date && o.slotId === slot.id,
      ).length;
      calendar.push({
        date,
        slotId: slot.id,
        count,
        capacity: slot.capacity,
        loadPct: Math.round((count / slot.capacity) * 100),
      });
    }
  }

  const stockLocations =
    fulfillmentLocationId === "all"
      ? locations
      : locations.filter((loc) => loc.id === fulfillmentLocationId);

  const stockByLocation = stockLocations.map((loc) => {
    let units = 0;
    let value = 0;
    let lowStockSkus = 0;
    let zeroStockSkus = 0;
    let skuCount = 0;
    for (const p of products) {
      const qty = p.stock[loc.id] ?? 0;
      if (qty > 0) skuCount += 1;
      units += qty;
      value += qty * p.purchasePrice;
      const threshold = Math.max(2, Math.round(p.minStock * 0.25));
      if (qty === 0) zeroStockSkus += 1;
      else if (qty <= threshold) lowStockSkus += 1;
    }
    return {
      locationId: loc.id,
      name: loc.name,
      skuCount,
      units,
      value,
      lowStockSkus,
      zeroStockSkus,
    };
  });

  const movedProductIds = new Set<string>();
  for (const t of stockTransfers) {
    for (const line of t.items) movedProductIds.add(line.productId);
  }
  for (const a of stockAdjustments) {
    for (const line of a.items) movedProductIds.add(line.productId);
  }

  const stockRows = products
    .map((p) => {
      const lowAt = (Object.keys(p.stock) as LocationId[]).filter((id) => {
        if (id === "LOC-WH") return false;
        if (
          fulfillmentLocationId !== "all" &&
          id !== fulfillmentLocationId
        ) {
          return false;
        }
        const threshold = Math.max(2, Math.round(p.minStock * 0.25));
        return p.stock[id] <= threshold;
      });
      const total =
        fulfillmentLocationId === "all"
          ? getProductTotalStock(p)
          : (p.stock[fulfillmentLocationId] ?? 0);
      return {
        id: p.id,
        sku: p.sku,
        name: p.name,
        category: p.categoryId,
        stock: { ...p.stock },
        total,
        value: total * p.purchasePrice,
        lowAt,
        noMovement: !movedProductIds.has(p.id),
      };
    })
    .filter((row) => {
      if (fulfillmentLocationId === "all") return true;
      return (row.stock[fulfillmentLocationId] ?? 0) > 0 || row.lowAt.length > 0;
    });

  const openTransfers = stockTransfers.filter((t) => {
    if (t.status !== "pending" && t.status !== "in_transit") return false;
    if (fulfillmentLocationId === "all") return true;
    return (
      t.fromLocationId === fulfillmentLocationId ||
      t.toLocationId === fulfillmentLocationId
    );
  });
  const periodAdjustments = stockAdjustments.filter((a) => {
    if (fulfillmentLocationId === "all") return true;
    return a.locationId === fulfillmentLocationId;
  });
  const adjustIn = periodAdjustments
    .filter((a) => a.type === "increase")
    .reduce((s, a) => s + a.approximateValue, 0);
  const adjustOut = periodAdjustments
    .filter((a) => a.type === "decrease")
    .reduce((s, a) => s + a.approximateValue, 0);

  const scopedCounts =
    fulfillmentLocationId === "all"
      ? inventoryCounts
      : inventoryCounts.filter((c) => c.locationId === fulfillmentLocationId);

  const openCounts = scopedCounts.filter(
    (c) =>
      c.status === "draft" || c.status === "counting" || c.status === "review",
  );
  const approvedCounts = scopedCounts.filter((c) => c.status === "approved");
  let absVarianceQty = 0;
  let absVarianceValue = 0;
  for (const c of scopedCounts) {
    const stats = getCountStats(c);
    absVarianceQty += stats.shortageQty + stats.surplusQty;
    absVarianceValue += stats.shortageValue + stats.surplusValue;
  }
  const countedLines = scopedCounts.reduce(
    (s, c) => s + c.lines.filter((l) => l.countedQty !== l.systemQty || c.status !== "draft").length,
    0,
  );
  const totalLines = scopedCounts.reduce((s, c) => s + c.lines.length, 0);

  const inventoryPeriods = scopedCounts.map((c) => {
    const stats = getCountStats(c);
    const progress =
      c.status === "approved"
        ? 100
        : c.status === "cancelled"
          ? 0
          : Math.round(
              (c.lines.filter((l) => l.countedQty !== l.systemQty || c.status !== "draft")
                .length /
                Math.max(1, c.lines.length)) *
                100,
            );
    return {
      id: c.id,
      refNo: c.refNo,
      location: getLocationName(c.locationId),
      status: inventoryCountStatusLabels[c.status],
      statusKey: c.status,
      startedAt: c.startedAt,
      itemCount: c.itemCount,
      varianceCount: c.varianceCount,
      shortageValue: stats.shortageValue,
      surplusValue: stats.surplusValue,
      progressPct: progress,
      href: `/inventory/${c.id}`,
    };
  });

  return {
    weekStart,
    weekDays,
    weekLabel: jalaliWeekLabel(weekStart),
    shippingKpis: {
      weekOrders: allOrders.length,
      capacityPct,
      todayDelivered,
      todayPendingShip,
      processing: countStatus("processing"),
      packaged: countStatus("packaged"),
      shipped: countStatus("shipped"),
      delivered: countStatus("delivered"),
      delayed: countStatus("delayed"),
      noSlot: countStatus("no_slot"),
      units: allOrders.reduce((s, o) => s + o.unitCount, 0),
      capacityUsed,
      capacityTotal,
    },
    pipeline,
    slotsChart,
    cities,
    calendar,
    orders: allOrders,
    stockByLocation,
    stockRows,
    movementSummary: {
      transferOpen: openTransfers.length,
      transferValue: openTransfers.reduce((s, t) => s + t.approximateValue, 0),
      adjustIn,
      adjustOut,
      adjustNet: adjustIn - adjustOut,
    },
    openTransfers,
    periodAdjustments,
    inventorySummary: {
      openPeriods: openCounts.length,
      approved: approvedCounts.length,
      absVarianceQty,
      absVarianceValue,
      progressPct: Math.round((countedLines / Math.max(1, totalLines)) * 100),
    },
    inventoryPeriods,
  };
}

export function getPickingFor(
  weekStart: string,
  day: string,
  slotId: DeliverySlotId,
  fulfillmentLocationId: LocationId | "all",
): PickingBasket[] {
  const orders = filterOrders(getWeekOrders(weekStart), fulfillmentLocationId);
  return buildPickingBaskets(orders, day, slotId);
}

export {
  DELIVERY_SLOTS,
  shippingOrderStatusColors,
  shippingOrderStatusLabels,
  stockTransferStatusLabels,
  stockAdjustmentReasonLabels,
};
