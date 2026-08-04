import type { Channel, LocationId } from "@/lib/types";

export type PaymentMethod =
  | "gateway"
  | "wallet"
  | "cash"
  | "card"
  | "credit";

export type PaymentStatus = "success" | "failed" | "pending";

export type PaymentTx = {
  id: string;
  date: string;
  orderRef: string;
  customer: string;
  mobile: string;
  amount: number;
  status: PaymentStatus;
  method: PaymentMethod;
  trackingCode?: string;
  locationId: LocationId;
  channel: Channel;
  posSessionId?: string;
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  gateway: "درگاه",
  wallet: "کیف پول",
  cash: "نقد",
  card: "کارت‌خوان",
  credit: "نسیه",
};

export const paymentMethodColors: Record<PaymentMethod, string> = {
  gateway: "#0f766e",
  wallet: "#0284c7",
  cash: "#d97706",
  card: "#2563eb",
  credit: "#7c3aed",
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  success: "موفق",
  failed: "ناموفق",
  pending: "در انتظار",
};

export const paymentStatusColors: Record<PaymentStatus, string> = {
  success: "#10b981",
  failed: "#ef4444",
  pending: "#f59e0b",
};

/** Mix: online → gateway/wallet; instore → cash/card; wholesale → credit/gateway */
export const paymentTransactions: PaymentTx[] = [
  {
    id: "pay-1",
    date: "2026-08-02T09:14:00",
    orderRef: "ON-1405-18421",
    customer: "سارا محمدی",
    mobile: "09121234567",
    amount: 1_080_000,
    status: "success",
    method: "gateway",
    trackingCode: "TRK-88421",
    locationId: "LOC-ON",
    channel: "online",
  },
  {
    id: "pay-2",
    date: "2026-08-02T09:15:00",
    orderRef: "ON-1405-18421",
    customer: "سارا محمدی",
    mobile: "09121234567",
    amount: 200_000,
    status: "success",
    method: "wallet",
    locationId: "LOC-ON",
    channel: "online",
  },
  {
    id: "pay-3",
    date: "2026-08-02T09:42:00",
    orderRef: "VN-1405-9021",
    customer: "مشتری حضوری",
    mobile: "09120000001",
    amount: 465_000,
    status: "success",
    method: "card",
    trackingCode: "POS-VN-9021",
    locationId: "LOC-VN",
    channel: "instore",
    posSessionId: "pos-vn-1",
  },
  {
    id: "pay-4",
    date: "2026-08-02T10:08:00",
    orderRef: "ON-1405-18418",
    customer: "مدرسه زنده یاد بهشتی",
    mobile: "02188776655",
    amount: 18_450_000,
    status: "success",
    method: "credit",
    locationId: "LOC-ON",
    channel: "wholesale",
  },
  {
    id: "pay-5",
    date: "2026-08-02T10:30:00",
    orderRef: "EK-1405-4410",
    customer: "رضا کریمی",
    mobile: "09351239876",
    amount: 890_000,
    status: "success",
    method: "cash",
    locationId: "LOC-EK",
    channel: "instore",
    posSessionId: "pos-ek-1",
  },
  {
    id: "pay-6",
    date: "2026-08-02T11:05:00",
    orderRef: "SH-1405-3102",
    customer: "نازنین احمدی",
    mobile: "09191112233",
    amount: 320_000,
    status: "success",
    method: "card",
    trackingCode: "POS-SH-3102",
    locationId: "LOC-SH",
    channel: "instore",
  },
  {
    id: "pay-7",
    date: "2026-08-02T11:38:00",
    orderRef: "ON-1405-18415",
    customer: "پویا رضایی",
    mobile: "09012345678",
    amount: 2_150_000,
    status: "success",
    method: "gateway",
    trackingCode: "TRK-88415",
    locationId: "LOC-ON",
    channel: "online",
  },
  {
    id: "pay-8",
    date: "2026-08-02T12:12:00",
    orderRef: "VN-1405-9018",
    customer: "دفتر فنی آذر",
    mobile: "09197654321",
    amount: 3_000_000,
    status: "success",
    method: "card",
    locationId: "LOC-VN",
    channel: "wholesale",
    posSessionId: "pos-vn-1",
  },
  {
    id: "pay-9",
    date: "2026-08-02T12:13:00",
    orderRef: "VN-1405-9018",
    customer: "دفتر فنی آذر",
    mobile: "09197654321",
    amount: 3_780_000,
    status: "pending",
    method: "credit",
    locationId: "LOC-VN",
    channel: "wholesale",
  },
  {
    id: "pay-10",
    date: "2026-08-02T13:25:00",
    orderRef: "ON-1405-18410",
    customer: "مریم حسینی",
    mobile: "09370001122",
    amount: 590_000,
    status: "success",
    method: "gateway",
    trackingCode: "TRK-88410",
    locationId: "LOC-ON",
    channel: "online",
  },
  {
    id: "pay-11",
    date: "2026-08-02T13:26:00",
    orderRef: "ON-1405-18410",
    customer: "مریم حسینی",
    mobile: "09370001122",
    amount: 150_000,
    status: "success",
    method: "wallet",
    locationId: "LOC-ON",
    channel: "online",
  },
  {
    id: "pay-12",
    date: "2026-08-01T16:40:00",
    orderRef: "ON-1405-18399",
    customer: "الهام کاظمی",
    mobile: "09021998877",
    amount: 780_000,
    status: "failed",
    method: "gateway",
    trackingCode: "TRK-FAIL-399",
    locationId: "LOC-ON",
    channel: "online",
  },
  {
    id: "pay-13",
    date: "2026-08-01T16:45:00",
    orderRef: "ON-1405-18399",
    customer: "الهام کاظمی",
    mobile: "09021998877",
    amount: 780_000,
    status: "success",
    method: "gateway",
    trackingCode: "TRK-88399",
    locationId: "LOC-ON",
    channel: "online",
  },
  {
    id: "pay-14",
    date: "2026-08-01T14:20:00",
    orderRef: "VN-1405-9012",
    customer: "فرهاد سلیمی",
    mobile: "09125554433",
    amount: 540_000,
    status: "success",
    method: "cash",
    locationId: "LOC-VN",
    channel: "instore",
    posSessionId: "pos-vn-2",
  },
  {
    id: "pay-15",
    date: "2026-08-01T11:10:00",
    orderRef: "EK-1405-4395",
    customer: "علی نوری",
    mobile: "09120003344",
    amount: 210_000,
    status: "success",
    method: "card",
    locationId: "LOC-EK",
    channel: "instore",
  },
  {
    id: "pay-16",
    date: "2026-07-31T18:05:00",
    orderRef: "ON-1405-18380",
    customer: "کیان شفیعی",
    mobile: "09126667788",
    amount: 1_420_000,
    status: "success",
    method: "wallet",
    locationId: "LOC-ON",
    channel: "online",
  },
  {
    id: "pay-17",
    date: "2026-07-30T12:30:00",
    orderRef: "SH-1405-3090",
    customer: "زهرا موسوی",
    mobile: "09351112233",
    amount: 175_000,
    status: "success",
    method: "cash",
    locationId: "LOC-SH",
    channel: "instore",
  },
  {
    id: "pay-18",
    date: "2026-07-29T09:50:00",
    orderRef: "ON-1405-18355",
    customer: "شرکت اداری پارس",
    mobile: "09125556677",
    amount: 4_200_000,
    status: "success",
    method: "gateway",
    trackingCode: "TRK-88355",
    locationId: "LOC-ON",
    channel: "online",
  },
  {
    id: "pay-19",
    date: "2026-07-28T15:15:00",
    orderRef: "VN-1405-8995",
    customer: "فرهاد سلیمی",
    mobile: "09125554433",
    amount: 380_000,
    status: "success",
    method: "card",
    locationId: "LOC-VN",
    channel: "instore",
    posSessionId: "pos-vn-2",
  },
  {
    id: "pay-20",
    date: "2026-07-27T10:00:00",
    orderRef: "ON-1405-18340",
    customer: "سارا محمدی",
    mobile: "09121234567",
    amount: 640_000,
    status: "pending",
    method: "gateway",
    locationId: "LOC-ON",
    channel: "online",
  },
];

export type SiteCoupon = {
  id: string;
  code: string;
  type: "percent" | "amount";
  value: number;
  usedCount: number;
  maxUses: number;
  startsAt: string;
  endsAt: string;
  active: boolean;
  channel: Channel | "all";
};

export const siteCoupons: SiteCoupon[] = [
  {
    id: "cp1",
    code: "SCHOOL1405",
    type: "percent",
    value: 15,
    usedCount: 186,
    maxUses: 500,
    startsAt: "2026-07-01",
    endsAt: "2026-09-15",
    active: true,
    channel: "online",
  },
  {
    id: "cp2",
    code: "WELCOME50",
    type: "amount",
    value: 50_000,
    usedCount: 420,
    maxUses: 1000,
    startsAt: "2026-01-01",
    endsAt: "2026-12-31",
    active: true,
    channel: "online",
  },
  {
    id: "cp3",
    code: "CART10",
    type: "percent",
    value: 10,
    usedCount: 95,
    maxUses: 200,
    startsAt: "2026-07-20",
    endsAt: "2026-08-20",
    active: true,
    channel: "online",
  },
  {
    id: "cp4",
    code: "ORG8",
    type: "percent",
    value: 8,
    usedCount: 34,
    maxUses: 100,
    startsAt: "2026-06-01",
    endsAt: "2026-12-01",
    active: true,
    channel: "wholesale",
  },
  {
    id: "cp5",
    code: "FLASH20",
    type: "percent",
    value: 20,
    usedCount: 210,
    maxUses: 210,
    startsAt: "2026-07-10",
    endsAt: "2026-07-18",
    active: false,
    channel: "online",
  },
  {
    id: "cp6",
    code: "APP100",
    type: "amount",
    value: 100_000,
    usedCount: 58,
    maxUses: 300,
    startsAt: "2026-07-01",
    endsAt: "2026-08-31",
    active: true,
    channel: "online",
  },
];

export type CouponUsageDay = {
  date: string;
  created: number;
  used: number;
  discountAmount: number;
};

/** Lightweight daily series ending demo day */
export const couponDailySeries: CouponUsageDay[] = Array.from(
  { length: 30 },
  (_, i) => {
    const d = new Date("2026-08-02T12:00:00+03:30");
    d.setDate(d.getDate() - (29 - i));
    const iso = d.toISOString().slice(0, 10);
    const used = 8 + ((i * 3) % 17);
    return {
      date: iso,
      created: i % 5 === 0 ? 1 : 0,
      used,
      discountAmount: used * (35_000 + (i % 7) * 8_000),
    };
  },
);
