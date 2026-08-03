import type { AnalyticsFilterState, NamedValue, SeriesPoint } from "@/lib/analytics/types";
import { eachDayInRange, inAnalyticsRange } from "@/lib/analytics/filters";
import {
  dailySalesMap,
  dailySalesSeries,
  locationAmount,
  type DailySalesRow,
} from "@/lib/data/analytics/sales-series";
import {
  buildChannelTargetGauges,
  buildTargetGauges,
  type TargetGauge,
} from "@/lib/data/analytics/sales-targets";
import { channelColors, channelLabels } from "@/lib/data/channels";
import { getLocationName } from "@/lib/data/locations";
import { discounts } from "@/lib/data/sale-extras";
import { posSessions } from "@/lib/data/pos";
import { sales } from "@/lib/data/sales";
import { matchChannel, matchLocation } from "@/lib/reports/filters";
import type { Channel, LocationId, Sale } from "@/lib/types";

const CITIES = [
  { name: "تهران", weight: 0.42, color: "#0f766e" },
  { name: "کرج", weight: 0.12, color: "#2563eb" },
  { name: "اصفهان", weight: 0.1, color: "#d97706" },
  { name: "مشهد", weight: 0.09, color: "#7c3aed" },
  { name: "شیراز", weight: 0.08, color: "#e11d48" },
  { name: "تبریز", weight: 0.07, color: "#0891b2" },
  { name: "سایر", weight: 0.12, color: "#64748b" },
];

const TIME_SLOTS = [
  { name: "۹–۱۲", weight: 0.22, color: "#2563eb" },
  { name: "۱۲–۱۵", weight: 0.28, color: "#0f766e" },
  { name: "۱۵–۱۸", weight: 0.31, color: "#d97706" },
  { name: "۱۸–۲۱", weight: 0.19, color: "#7c3aed" },
];

const TOP_PRODUCTS = [
  "خودکار آبی پارسیکار ۰.۷",
  "دفتر ۱۰۰ برگ سیمی",
  "کاغذ A4 هشتاد گرم",
  "کوله‌پشتی مدرسه",
  "ماژیک وایت‌برد",
  "جامدادی پارچه‌ای",
  "مداد رنگی فابر ۲۴تایی",
  "پوشه دکمه دار",
];

function filterRows(filter: AnalyticsFilterState): DailySalesRow[] {
  return dailySalesSeries.filter((row) => {
    if (!inAnalyticsRange(`${row.date}T12:00:00`, filter.datePreset)) return false;
    return true;
  });
}

function scaleRow(row: DailySalesRow, filter: AnalyticsFilterState): DailySalesRow {
  let factor = 1;

  if (filter.locationId !== "all" && filter.locationId !== "LOC-WH") {
    const locAmt = locationAmount(row, filter.locationId);
    factor = row.gross > 0 ? locAmt / row.gross : 0;
  }

  if (filter.channel !== "all") {
    const channelShare = row.gross > 0 ? row[filter.channel] / row.gross : 0;
    factor *= channelShare;
  }

  const s = (n: number) => Math.round(n * factor);

  return {
    ...row,
    gross: s(row.gross),
    net: s(row.net),
    discount: s(row.discount),
    couponDiscount: s(row.couponDiscount),
    ordersPaid: Math.max(0, s(row.ordersPaid)),
    ordersDelivered: Math.max(0, s(row.ordersDelivered)),
    ordersCancelled: Math.max(0, s(row.ordersCancelled)),
    online:
      filter.channel === "all" || filter.channel === "online" ? s(row.online) : 0,
    instore:
      filter.channel === "all" || filter.channel === "instore" ? s(row.instore) : 0,
    wholesale:
      filter.channel === "all" || filter.channel === "wholesale"
        ? s(row.wholesale)
        : 0,
    locOn: s(row.locOn),
    locVn: s(row.locVn),
    locEk: s(row.locEk),
    locSh: s(row.locSh),
    registrations:
      filter.channel === "instore" || filter.channel === "wholesale"
        ? Math.round(row.registrations * 0.12 * factor)
        : s(row.registrations),
    logins: filter.channel === "instore" ? Math.round(row.posInvoices * 1.2) : s(row.logins),
    firstBuyers: Math.max(0, s(row.firstBuyers)),
    repeatBuyers: Math.max(0, s(row.repeatBuyers)),
    posInvoices: filter.channel === "online" ? 0 : Math.max(0, s(row.posInvoices)),
    views: filter.channel === "instore" ? Math.round(row.views * 0.05) : s(row.views),
    withCoupon: Math.max(0, s(row.withCoupon)),
    withoutCoupon: Math.max(0, s(row.withoutCoupon)),
  };
}


function sum(rows: DailySalesRow[], key: keyof DailySalesRow) {
  return rows.reduce((acc, row) => acc + (typeof row[key] === "number" ? (row[key] as number) : 0), 0);
}

function distribute(total: number, items: Array<{ name: string; weight: number; color: string }>): NamedValue[] {
  return items.map((item) => ({
    name: item.name,
    value: Math.round(total * item.weight),
    color: item.color,
  }));
}

export type SalesAnalyticsPayload = {
  filter: AnalyticsFilterState;
  salesKpis: {
    todayNet: number;
    gross: number;
    net: number;
    discount: number;
    couponDiscount: number;
    ordersPaid: number;
  };
  userKpis: {
    registrations: number;
    logins: number;
    namedProfiles: number;
    orderLoginRatio: number;
  };
  orderKpis: {
    paid: number;
    delivered: number;
    cancelled: number;
    couponShare: number;
  };
  customerKpis: {
    firstBuyers: number;
    repeatBuyers: number;
    topPurchase: number;
  };
  dayTargets: TargetGauge[];
  channelTargets: TargetGauge[];
  charts: {
    registrations: SeriesPoint[];
    logins: SeriesPoint[];
    ordersVsLogins: SeriesPoint[];
    revenueTrend: SeriesPoint[];
    funnel: NamedValue[];
    funnelInstore: NamedValue[];
    orderStatus: NamedValue[];
    paymentMix: NamedValue[];
    cities: NamedValue[];
    couponShare: NamedValue[];
    discountSplit: NamedValue[];
    topCoupons: SeriesPoint[];
    timeSlices: NamedValue[];
    timeSliceStatus: NamedValue[];
    repeatCustomers: NamedValue[];
    topCustomers: SeriesPoint[];
    topProducts: SeriesPoint[];
    productViewsPeriod: SeriesPoint[];
    productViewsTotal: SeriesPoint[];
    viewsVsSales: SeriesPoint[];
    channelTrend: SeriesPoint[];
    channelShare: NamedValue[];
    locationSales: SeriesPoint[];
    posShift: SeriesPoint[];
  };
  recentSales: Sale[];
  openRegisters: Array<{
    id: string;
    location: string;
    cashier: string;
    invoiceCount: number;
    total: number;
    status: string;
  }>;
};

export function buildSalesAnalyticsPayload(
  filter: AnalyticsFilterState,
): SalesAnalyticsPayload {
  const raw = filterRows(filter);
  const rows = raw.map((row) => scaleRow(row, filter));
  const today = scaleRow(dailySalesMap["2026-08-02"] ?? dailySalesSeries.at(-1)!, filter);

  const gross = sum(rows, "gross");
  const net = sum(rows, "net");
  const discount = sum(rows, "discount");
  const couponDiscount = sum(rows, "couponDiscount");
  const ordersPaid = sum(rows, "ordersPaid");
  const ordersDelivered = sum(rows, "ordersDelivered");
  const ordersCancelled = sum(rows, "ordersCancelled");
  const registrations = sum(rows, "registrations");
  const logins = sum(rows, "logins");
  const firstBuyers = sum(rows, "firstBuyers");
  const repeatBuyers = sum(rows, "repeatBuyers");
  const withCoupon = sum(rows, "withCoupon");
  const views = sum(rows, "views");

  const days = eachDayInRange(filter.datePreset);
  const chartRows = days
    .map((iso) => {
      const base = dailySalesMap[iso];
      return base ? scaleRow(base, filter) : null;
    })
    .filter(Boolean) as DailySalesRow[];

  // downsample long ranges for readable charts
  const step = chartRows.length > 60 ? Math.ceil(chartRows.length / 45) : 1;
  const sampled = chartRows.filter((_, i) => i % step === 0 || i === chartRows.length - 1);

  const onlineGross = sum(rows, "online");
  const instoreGross = sum(rows, "instore");
  const wholesaleGross = sum(rows, "wholesale");

  const filteredSales = sales.filter(
    (sale) =>
      inAnalyticsRange(sale.date, filter.datePreset) &&
      matchLocation(sale.locationId, filter.locationId) &&
      matchChannel(sale.channel, filter.channel),
  );

  const topCustomerMap = new Map<string, number>();
  for (const sale of filteredSales) {
    topCustomerMap.set(sale.customer, (topCustomerMap.get(sale.customer) ?? 0) + sale.amount);
  }
  const topCustomers = [...topCustomerMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, value]) => ({ name: name.slice(0, 14), value }));

  const productSales = TOP_PRODUCTS.map((name, i) => ({
    name: name.length > 16 ? `${name.slice(0, 16)}…` : name,
    value: Math.round(net * (0.14 - i * 0.012) * (0.85 + (i % 3) * 0.08)),
    views: Math.round(views * (0.12 - i * 0.01)),
    viewsTotal: Math.round(views * (0.4 - i * 0.03) * 3.2),
  }));

  const openRegisters = posSessions
    .filter((session) => {
      if (session.status !== "open") return false;
      return matchLocation(session.locationId, filter.locationId);
    })
    .map((session) => ({
      id: session.id,
      location: getLocationName(session.locationId),
      cashier: session.cashier,
      invoiceCount: session.invoiceCount,
      total: session.cashSales + session.cardSales + session.otherSales,
      status: "باز",
    }));

  const couponSharePct = ordersPaid > 0 ? withCoupon / ordersPaid : 0;

  return {
    filter,
    salesKpis: {
      todayNet: today.net,
      gross,
      net,
      discount,
      couponDiscount,
      ordersPaid,
    },
    userKpis: {
      registrations,
      logins,
      namedProfiles: Math.round(registrations * 0.78),
      orderLoginRatio: logins > 0 ? Number(((ordersPaid / logins) * 100).toFixed(1)) : 0,
    },
    orderKpis: {
      paid: ordersPaid,
      delivered: ordersDelivered,
      cancelled: ordersCancelled,
      couponShare: Number((couponSharePct * 100).toFixed(1)),
    },
    customerKpis: {
      firstBuyers,
      repeatBuyers,
      topPurchase: topCustomers[0]?.value ?? Math.round(net * 0.08),
    },
    dayTargets: buildTargetGauges("2026-08-02", 6),
    channelTargets: buildChannelTargetGauges("2026-08-02"),
    charts: {
      registrations: sampled.map((r) => ({ label: r.label, value: r.registrations })),
      logins: sampled.map((r) => ({ label: r.label, value: r.logins })),
      ordersVsLogins: sampled.map((r) => ({
        label: r.label,
        orders: r.ordersPaid,
        logins: Math.round(r.logins / 4),
      })),
      revenueTrend: sampled.map((r) => ({
        label: r.label,
        gross: r.gross,
        net: r.net,
      })),
      funnel: [
        { name: "بازدید محصول", value: Math.round(views * 1.1), color: "#94a3b8" },
        { name: "افزودن سبد", value: Math.round(ordersPaid * 2.4), color: "#64748b" },
        { name: "ثبت سفارش", value: Math.round(ordersPaid * 1.35), color: "#2563eb" },
        { name: "پرداخت", value: ordersPaid, color: "#0f766e" },
        { name: "ارسال", value: Math.round(ordersDelivered * 1.08), color: "#059669" },
        { name: "تحویل", value: ordersDelivered, color: "#047857" },
      ],
      funnelInstore: [
        { name: "ورود به شعبه", value: Math.round(sum(rows, "posInvoices") * 3.2), color: "#94a3b8" },
        { name: "ثبت در صندوق", value: Math.round(sum(rows, "posInvoices") * 1.15), color: "#2563eb" },
        { name: "پرداخت", value: sum(rows, "posInvoices"), color: "#0f766e" },
        { name: "تحویل فوری", value: Math.round(sum(rows, "posInvoices") * 0.97), color: "#047857" },
      ],
      orderStatus: [
        { name: "پرداخت‌شده", value: ordersPaid, color: "#0f766e" },
        { name: "در آماده‌سازی", value: Math.round(ordersPaid * 0.12), color: "#2563eb" },
        { name: "ارسال‌شده", value: Math.round(ordersPaid * 0.18), color: "#0891b2" },
        { name: "تحویل‌شده", value: ordersDelivered, color: "#059669" },
        { name: "لغو / مرجوع", value: ordersCancelled, color: "#e11d48" },
      ],
      paymentMix: [
        { name: "درگاه آنلاین", value: Math.round(gross * 0.34), color: "#2563eb" },
        { name: "کارت حضوری", value: Math.round(gross * 0.28), color: "#0f766e" },
        { name: "نقد", value: Math.round(gross * 0.14), color: "#d97706" },
        { name: "نسیه / عمده", value: Math.round(gross * 0.16), color: "#7c3aed" },
        { name: "کیف پول", value: Math.round(gross * 0.08), color: "#0891b2" },
      ],
      cities: distribute(net, CITIES),
      couponShare: [
        { name: "با کوپن", value: withCoupon, color: "#7c3aed" },
        { name: "بدون کوپن", value: Math.max(0, ordersPaid - withCoupon), color: "#94a3b8" },
      ],
      discountSplit: [
        { name: "کد تخفیف", value: couponDiscount, color: "#7c3aed" },
        { name: "تخفیف کالا", value: Math.round(discount * 0.38), color: "#2563eb" },
        { name: "تخفیف شعبه‌ای", value: Math.round(discount * 0.18), color: "#059669" },
        { name: "سایر", value: Math.max(0, discount - couponDiscount - Math.round(discount * 0.56)), color: "#94a3b8" },
      ],
      topCoupons: discounts
        .filter((d) => d.status === "active" || d.usedCount > 0)
        .slice(0, 6)
        .map((d) => ({
          name: d.code,
          value: d.usedCount * (d.type === "percent" ? 85_000 : d.value),
        })),
      timeSlices: distribute(Math.round(ordersPaid * 0.62), TIME_SLOTS),
      timeSliceStatus: [
        { name: "به‌موقع", value: Math.round(ordersPaid * 0.48), color: "#059669" },
        { name: "در بازه", value: Math.round(ordersPaid * 0.28), color: "#2563eb" },
        { name: "تأخیر", value: Math.round(ordersPaid * 0.1), color: "#d97706" },
        { name: "معوق", value: Math.round(ordersPaid * 0.06), color: "#e11d48" },
      ],
      repeatCustomers: [
        { name: "خرید اول", value: firstBuyers, color: "#2563eb" },
        { name: "تکراری", value: repeatBuyers, color: "#0f766e" },
      ],
      topCustomers:
        topCustomers.length > 0
          ? topCustomers
          : [
              { name: "مدرسه بهشتی", value: Math.round(net * 0.09) },
              { name: "سارا محمدی", value: Math.round(net * 0.05) },
              { name: "دفتر فنی آذر", value: Math.round(net * 0.04) },
            ],
      topProducts: productSales.map((p) => ({ name: p.name, value: p.value })),
      productViewsPeriod: productSales.map((p) => ({ name: p.name, value: p.views })),
      productViewsTotal: productSales.map((p) => ({ name: p.name, value: p.viewsTotal })),
      viewsVsSales: productSales.slice(0, 6).map((p) => ({
        name: p.name,
        views: p.views,
        sales: Math.round(p.value / 50_000),
      })),
      channelTrend: sampled.map((r) => ({
        label: r.label,
        online: r.online,
        instore: r.instore,
        wholesale: r.wholesale,
      })),
      channelShare: (Object.keys(channelLabels) as Channel[]).map((channel) => ({
        name: channelLabels[channel],
        value: channel === "online" ? onlineGross : channel === "instore" ? instoreGross : wholesaleGross,
        color: channelColors[channel],
      })),
      locationSales: (
        [
          ["LOC-ON", sum(rows, "locOn")],
          ["LOC-VN", sum(rows, "locVn")],
          ["LOC-EK", sum(rows, "locEk")],
          ["LOC-SH", sum(rows, "locSh")],
        ] as Array<[LocationId, number]>
      ).map(([id, value]) => ({
        name: getLocationName(id).replace("شعبه ", "").replace("فروشگاه ", ""),
        value,
      })),
      posShift: openRegisters.map((reg) => ({
        name: reg.location.replace("شعبه ", ""),
        value: reg.total,
        invoices: reg.invoiceCount,
      })),
    },
    recentSales: filteredSales.slice(0, 12),
    openRegisters,
  };
}
