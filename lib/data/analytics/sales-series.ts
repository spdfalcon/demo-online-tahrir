import { sales } from "@/lib/data/sales";
import type { Channel, LocationId } from "@/lib/types";

const DEMO_DAY = "2026-08-02";

/** Deterministic PRNG for stable demo charts */
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export type DailySalesRow = {
  date: string;
  label: string;
  gross: number;
  net: number;
  discount: number;
  couponDiscount: number;
  ordersPaid: number;
  ordersDelivered: number;
  ordersCancelled: number;
  online: number;
  instore: number;
  wholesale: number;
  locOn: number;
  locVn: number;
  locEk: number;
  locSh: number;
  registrations: number;
  logins: number;
  firstBuyers: number;
  repeatBuyers: number;
  posInvoices: number;
  views: number;
  withCoupon: number;
  withoutCoupon: number;
};

const CHANNELS: Channel[] = ["online", "instore", "wholesale"];
const STORE_LOCS: LocationId[] = ["LOC-ON", "LOC-VN", "LOC-EK", "LOC-SH"];

function jalaliShortLabel(iso: string) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(`${iso}T12:00:00`));
}

/** Build ~400 days of daily analytics ending 2026-08-02 */
function buildSeries(): DailySalesRow[] {
  const rand = mulberry32(1405);
  const end = new Date("2026-08-02T12:00:00+03:30");
  const rows: DailySalesRow[] = [];

  for (let i = 399; i >= 0; i -= 1) {
    const d = new Date(end);
    d.setDate(end.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const dow = d.getDay(); // 0 Sun … 5 Fri weekend-ish
    const weekendFactor = dow === 5 || dow === 4 ? 0.72 : 1;
    const seasonBoost = iso >= "2026-07-15" && iso <= "2026-09-10" ? 1.35 : 1;
    const base = (48_000_000 + rand() * 22_000_000) * weekendFactor * seasonBoost;

    const onlineShare = 0.38 + rand() * 0.08;
    const instoreShare = 0.42 + rand() * 0.06;
    const wholesaleShare = Math.max(0.12, 1 - onlineShare - instoreShare);

    const online = Math.round(base * onlineShare);
    const instore = Math.round(base * instoreShare);
    const wholesale = Math.round(base * wholesaleShare);
    const gross = online + instore + wholesale;
    const discount = Math.round(gross * (0.04 + rand() * 0.05));
    const couponDiscount = Math.round(discount * (0.35 + rand() * 0.3));
    const net = gross - discount;

    const ordersPaid = Math.round(85 + rand() * 70 * weekendFactor * seasonBoost);
    const ordersDelivered = Math.round(ordersPaid * (0.72 + rand() * 0.15));
    const ordersCancelled = Math.round(ordersPaid * (0.04 + rand() * 0.05));
    const withCoupon = Math.round(ordersPaid * (0.22 + rand() * 0.15));

    const locOn = online;
    const locVn = Math.round(instore * (0.38 + rand() * 0.08));
    const locEk = Math.round(instore * (0.32 + rand() * 0.06));
    const locSh = Math.max(0, instore - locVn - locEk);
    const locOnAdj = locOn + Math.round(wholesale * 0.85);

    rows.push({
      date: iso,
      label: jalaliShortLabel(iso),
      gross,
      net,
      discount,
      couponDiscount,
      ordersPaid,
      ordersDelivered,
      ordersCancelled,
      online,
      instore,
      wholesale,
      locOn: locOnAdj,
      locVn,
      locEk,
      locSh: locSh + Math.round(wholesale * 0.15),
      registrations: Math.round(18 + rand() * 35 * seasonBoost),
      logins: Math.round(220 + rand() * 180),
      firstBuyers: Math.round(ordersPaid * (0.28 + rand() * 0.12)),
      repeatBuyers: Math.round(ordersPaid * (0.45 + rand() * 0.15)),
      posInvoices: Math.round(28 + rand() * 40 * weekendFactor),
      views: Math.round(3200 + rand() * 2800 * seasonBoost),
      withCoupon,
      withoutCoupon: ordersPaid - withCoupon,
    });
  }

  return rows;
}

/** Keep demo-day series totals ≈ invoice amounts in `lib/data/sales.ts`. */
function alignDemoDayWithInvoices(rows: DailySalesRow[]): DailySalesRow[] {
  const daySales = sales.filter((s) => s.date.startsWith(DEMO_DAY));
  if (daySales.length === 0) return rows;

  let online = 0;
  let instore = 0;
  let wholesale = 0;
  let locOn = 0;
  let locVn = 0;
  let locEk = 0;
  let locSh = 0;
  let paid = 0;
  let pending = 0;

  for (const sale of daySales) {
    if (sale.channel === "online") online += sale.amount;
    else if (sale.channel === "instore") instore += sale.amount;
    else wholesale += sale.amount;

    if (sale.locationId === "LOC-ON") locOn += sale.amount;
    else if (sale.locationId === "LOC-VN") locVn += sale.amount;
    else if (sale.locationId === "LOC-EK") locEk += sale.amount;
    else if (sale.locationId === "LOC-SH") locSh += sale.amount;

    if (sale.paymentStatus === "paid") paid += 1;
    else pending += 1;
  }

  const gross = online + instore + wholesale;
  const discount = Math.round(gross * 0.045);
  const couponDiscount = Math.round(discount * 0.4);
  const net = gross - discount;
  const ordersPaid = paid + Math.max(0, daySales.length - paid - pending);
  const posInvoices = daySales.filter((s) => s.channel === "instore").length;

  return rows.map((row) => {
    if (row.date !== DEMO_DAY) return row;
    return {
      ...row,
      gross,
      net,
      discount,
      couponDiscount,
      online,
      instore,
      wholesale,
      locOn,
      locVn,
      locEk,
      locSh,
      ordersPaid: Math.max(ordersPaid, daySales.length),
      ordersDelivered: Math.round(daySales.length * 0.55),
      ordersCancelled: Math.max(1, Math.round(daySales.length * 0.08)),
      posInvoices: Math.max(posInvoices, 4),
      firstBuyers: Math.round(daySales.length * 0.35),
      repeatBuyers: Math.round(daySales.length * 0.45),
      withCoupon: Math.round(daySales.length * 0.25),
      withoutCoupon: Math.max(0, daySales.length - Math.round(daySales.length * 0.25)),
    };
  });
}

export const dailySalesSeries: DailySalesRow[] = alignDemoDayWithInvoices(
  buildSeries(),
);

export const dailySalesMap = Object.fromEntries(
  dailySalesSeries.map((row) => [row.date, row]),
) as Record<string, DailySalesRow>;

export function channelAmount(row: DailySalesRow, channel: Channel) {
  return row[channel];
}

export function locationAmount(row: DailySalesRow, locationId: LocationId) {
  if (locationId === "LOC-ON") return row.locOn;
  if (locationId === "LOC-VN") return row.locVn;
  if (locationId === "LOC-EK") return row.locEk;
  if (locationId === "LOC-SH") return row.locSh;
  return 0;
}

export { CHANNELS, STORE_LOCS };
