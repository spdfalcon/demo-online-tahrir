import type { LocationId, ShipmentStatus } from "@/lib/types";

export type DeliverySlotId = "s9" | "s12" | "s15" | "s18";

export const DELIVERY_SLOTS: Array<{
  id: DeliverySlotId;
  label: string;
  capacity: number;
}> = [
  { id: "s9", label: "۹–۱۲", capacity: 18 },
  { id: "s12", label: "۱۲–۱۵", capacity: 22 },
  { id: "s15", label: "۱۵–۱۸", capacity: 24 },
  { id: "s18", label: "۱۸–۲۱", capacity: 16 },
];

/** Open delivery days: Sat–Thu (جمعه بسته) */
export const WEEKDAY_FA = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;

export type ShippingOrderStatus =
  | "processing"
  | "packaged"
  | "shipped"
  | "delivered"
  | "delayed"
  | "no_slot";

export const shippingOrderStatusLabels: Record<ShippingOrderStatus, string> = {
  processing: "در حال پردازش",
  packaged: "بسته‌بندی",
  shipped: "ارسال",
  delivered: "تحویل",
  delayed: "معوق",
  no_slot: "بدون بازه",
};

export const shippingOrderStatusColors: Record<ShippingOrderStatus, string> = {
  processing: "#2563eb",
  packaged: "#7c3aed",
  shipped: "#0891b2",
  delivered: "#059669",
  delayed: "#e11d48",
  no_slot: "#94a3b8",
};

export type ShippingWeekOrder = {
  id: string;
  orderNo: string;
  deliveryDate: string; // YYYY-MM-DD
  slotId: DeliverySlotId | null;
  status: ShippingOrderStatus;
  city: string;
  customer: string;
  mobile: string;
  itemCount: number;
  unitCount: number;
  amount: number;
  trackingCode?: string;
  fulfillmentLocationId: LocationId;
  basketLabel: string;
};

export type PickingBasketLine = {
  sku: string;
  name: string;
  qty: number;
  bin: string;
};

export type PickingBasket = {
  orderId: string;
  orderNo: string;
  basketNo: string;
  slotId: DeliverySlotId;
  deliveryDate: string;
  customer: string;
  lines: PickingBasketLine[];
  fulfillmentLocationId: LocationId;
};

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const CITIES = ["تهران", "کرج", "اصفهان", "مشهد", "شیراز", "تبریز", "اهواز"];
const NAMES = [
  "سارا محمدی",
  "پویا رضایی",
  "نازنین احمدی",
  "رضا کریمی",
  "مهدی نوری",
  "الهام فرهادی",
  "مدرسه بهشتی",
  "دفتر فنی آذر",
  "شرکت پارس",
  "مینا صالحی",
];
const SKUS = [
  { sku: "PEN-PSK-BLU-07", name: "خودکار آبی پارسیکار ۰.۷" },
  { sku: "NB-100-WIRE", name: "دفتر ۱۰۰ برگ سیمی" },
  { sku: "PPR-A4-80", name: "کاغذ A4 هشتاد گرم" },
  { sku: "MRK-WB-BLK", name: "ماژیک وایت‌برد مشکی" },
  { sku: "BAG-SCH-AZR", name: "کوله‌پشتی مدرسه آذر" },
  { sku: "HL-FBR-YLW", name: "هایلایتر زرد فابر" },
];
const FULFILL: LocationId[] = ["LOC-ON", "LOC-WH", "LOC-VN", "LOC-EK", "LOC-SH"];
const STATUSES: ShippingOrderStatus[] = [
  "processing",
  "packaged",
  "shipped",
  "delivered",
  "delayed",
  "no_slot",
];

/** Demo anchor week containing 2026-08-02 (Sun): Sat 08-01 → Fri 08-07 */
export const DEMO_WEEK_START = "2026-08-01";

export function addDaysIso(iso: string, days: number) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getWeekStart(offsetWeeks: number): string {
  const base = new Date(`${DEMO_WEEK_START}T12:00:00`);
  base.setDate(base.getDate() + offsetWeeks * 7);
  return base.toISOString().slice(0, 10);
}

export function getWeekDays(weekStart: string): string[] {
  // Sat–Thu open (6 days); still list Fri for calendar but mark closed
  return Array.from({ length: 7 }, (_, i) => addDaysIso(weekStart, i));
}

function buildOrdersForWeek(weekStart: string, seed: number): ShippingWeekOrder[] {
  const rand = mulberry32(seed);
  const orders: ShippingWeekOrder[] = [];
  let n = 1;

  for (let day = 0; day < 6; day += 1) {
    const date = addDaysIso(weekStart, day);
    const dayLoad = 6 + Math.floor(rand() * 5);
    for (let i = 0; i < dayLoad; i += 1) {
      const noSlot = rand() < 0.06;
      const slot = noSlot
        ? null
        : DELIVERY_SLOTS[Math.floor(rand() * DELIVERY_SLOTS.length)]!.id;
      let status: ShippingOrderStatus = STATUSES[Math.floor(rand() * 4)]!;
      if (noSlot) status = "no_slot";
      else if (rand() < 0.08) status = "delayed";
      else if (day <= 1 && rand() < 0.45) status = "delivered";
      else if (day === 0 && rand() < 0.2) status = "shipped";

      const itemCount = 1 + Math.floor(rand() * 5);
      const unitCount = itemCount + Math.floor(rand() * 8);
      const fulfill = FULFILL[Math.floor(rand() * FULFILL.length)]!;

      orders.push({
        id: `wo-${weekStart}-${n}`,
        orderNo: `WEB-${45800 + seed % 100 + n}`,
        deliveryDate: date,
        slotId: slot,
        status,
        city: CITIES[Math.floor(rand() * CITIES.length)]!,
        customer: NAMES[Math.floor(rand() * NAMES.length)]!,
        mobile: `09${String(10 + Math.floor(rand() * 89)).padStart(2, "0")}${String(1000000 + Math.floor(rand() * 8999999)).slice(0, 7)}`,
        itemCount,
        unitCount,
        amount: Math.round((280_000 + rand() * 4_200_000) / 1000) * 1000,
        trackingCode:
          status === "shipped" || status === "delivered"
            ? `TRK${Math.floor(1e9 + rand() * 9e9)}`
            : undefined,
        fulfillmentLocationId: fulfill,
        basketLabel: `B-${String.fromCharCode(65 + (n % 12))}${1 + (n % 9)}`,
      });
      n += 1;
    }
  }
  return orders;
}

/** Prebuild ±2 weeks around demo week for navigation */
const WEEK_CACHE = new Map<string, ShippingWeekOrder[]>();

export function getWeekOrders(weekStart: string): ShippingWeekOrder[] {
  if (!WEEK_CACHE.has(weekStart)) {
    const offset =
      (new Date(`${weekStart}T12:00:00`).getTime() -
        new Date(`${DEMO_WEEK_START}T12:00:00`).getTime()) /
      (7 * 86400000);
    WEEK_CACHE.set(weekStart, buildOrdersForWeek(weekStart, 1405 + Math.round(offset * 17)));
  }
  return WEEK_CACHE.get(weekStart)!;
}

export function buildPickingBaskets(
  orders: ShippingWeekOrder[],
  day: string,
  slotId: DeliverySlotId,
): PickingBasket[] {
  return orders
    .filter(
      (o) =>
        o.deliveryDate === day &&
        o.slotId === slotId &&
        o.status !== "delivered" &&
        o.status !== "no_slot",
    )
    .map((o, idx) => {
      const lineCount = Math.min(4, o.itemCount);
      const lines: PickingBasketLine[] = Array.from({ length: lineCount }, (_, i) => {
        const sku = SKUS[(idx + i) % SKUS.length]!;
        return {
          sku: sku.sku,
          name: sku.name,
          qty: 1 + ((idx + i) % 4),
          bin: `${String.fromCharCode(65 + ((idx + i) % 6))}-${10 + ((idx * 3 + i) % 40)}`,
        };
      });
      return {
        orderId: o.id,
        orderNo: o.orderNo,
        basketNo: o.basketLabel,
        slotId,
        deliveryDate: day,
        customer: o.customer,
        lines,
        fulfillmentLocationId: o.fulfillmentLocationId,
      };
    });
}

export function mapShipmentStatus(status: ShipmentStatus): ShippingOrderStatus {
  if (status === "queued") return "processing";
  if (status === "preparing") return "packaged";
  if (status === "shipped") return "shipped";
  return "delivered";
}
