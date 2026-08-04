import type { Channel, LocationId } from "@/lib/types";

export type CartOwnerType = "registered" | "guest";

export type CartRow = {
  id: string;
  ownerName: string;
  mobile: string;
  ownerType: CartOwnerType;
  itemCount: number;
  value: number;
  coupon?: string;
  active: boolean;
  ageHours: number;
  abandoned: boolean;
  updatedAt: string;
  /** Always online store — type A */
  channel: "online";
  locationId: "LOC-ON";
};

export type WishlistItem = {
  id: string;
  productName: string;
  sku: string;
  userName: string;
  mobile: string;
  addedAt: string;
  channel: "online";
};

export type WishlistList = {
  id: string;
  userName: string;
  mobile: string;
  itemCount: number;
  updatedAt: string;
};

export type SiteAccount = {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  city: string;
  addressCount: number;
  status: "active" | "inactive" | "pending";
  registeredAt: string;
  lastLoginAt: string;
  orderCount: number;
  /** Optional link to instore purchase via same mobile */
  hasInstorePurchase: boolean;
  preferredChannel: Channel;
  nearestLocationId?: LocationId;
};

/** Online-only carts — no fake instore rows */
export const carts: CartRow[] = [
  {
    id: "cart1",
    ownerName: "سارا محمدی",
    mobile: "09121234567",
    ownerType: "registered",
    itemCount: 4,
    value: 890_000,
    coupon: "WELCOME50",
    active: true,
    ageHours: 2,
    abandoned: false,
    updatedAt: "2026-08-02T11:40:00",
    channel: "online",
    locationId: "LOC-ON",
  },
  {
    id: "cart2",
    ownerName: "مهمان",
    mobile: "09120001122",
    ownerType: "guest",
    itemCount: 2,
    value: 340_000,
    active: true,
    ageHours: 28,
    abandoned: true,
    updatedAt: "2026-08-01T08:20:00",
    channel: "online",
    locationId: "LOC-ON",
  },
  {
    id: "cart3",
    ownerName: "پویا رضایی",
    mobile: "09012345678",
    ownerType: "registered",
    itemCount: 6,
    value: 1_520_000,
    active: true,
    ageHours: 5,
    abandoned: false,
    updatedAt: "2026-08-02T09:10:00",
    channel: "online",
    locationId: "LOC-ON",
  },
  {
    id: "cart4",
    ownerName: "مریم حسینی",
    mobile: "09370001122",
    ownerType: "registered",
    itemCount: 1,
    value: 180_000,
    active: false,
    ageHours: 72,
    abandoned: true,
    updatedAt: "2026-07-30T14:00:00",
    channel: "online",
    locationId: "LOC-ON",
  },
  {
    id: "cart5",
    ownerName: "مهمان",
    mobile: "09351110022",
    ownerType: "guest",
    itemCount: 3,
    value: 620_000,
    coupon: "CART10",
    active: true,
    ageHours: 18,
    abandoned: true,
    updatedAt: "2026-08-01T18:30:00",
    channel: "online",
    locationId: "LOC-ON",
  },
  {
    id: "cart6",
    ownerName: "یلدا قربانی",
    mobile: "09211223344",
    ownerType: "registered",
    itemCount: 5,
    value: 980_000,
    active: true,
    ageHours: 1,
    abandoned: false,
    updatedAt: "2026-08-02T12:50:00",
    channel: "online",
    locationId: "LOC-ON",
  },
  {
    id: "cart7",
    ownerName: "کیان شفیعی",
    mobile: "09126667788",
    ownerType: "registered",
    itemCount: 2,
    value: 450_000,
    active: true,
    ageHours: 40,
    abandoned: true,
    updatedAt: "2026-07-31T20:15:00",
    channel: "online",
    locationId: "LOC-ON",
  },
  {
    id: "cart8",
    ownerName: "الهام کاظمی",
    mobile: "09021998877",
    ownerType: "registered",
    itemCount: 7,
    value: 2_100_000,
    active: true,
    ageHours: 8,
    abandoned: false,
    updatedAt: "2026-08-02T06:40:00",
    channel: "online",
    locationId: "LOC-ON",
  },
  {
    id: "cart9",
    ownerName: "مهمان",
    mobile: "09123334455",
    ownerType: "guest",
    itemCount: 1,
    value: 95_000,
    active: true,
    ageHours: 50,
    abandoned: true,
    updatedAt: "2026-07-31T10:00:00",
    channel: "online",
    locationId: "LOC-ON",
  },
  {
    id: "cart10",
    ownerName: "مهدی جعفری",
    mobile: "09354445566",
    ownerType: "registered",
    itemCount: 3,
    value: 710_000,
    active: true,
    ageHours: 12,
    abandoned: false,
    updatedAt: "2026-08-02T01:20:00",
    channel: "online",
    locationId: "LOC-ON",
  },
];

export const wishlistItems: WishlistItem[] = [
  {
    id: "wi1",
    productName: "خودکار آبی پارسیکار ۰.۷",
    sku: "PEN-PSK-BLU-07",
    userName: "سارا محمدی",
    mobile: "09121234567",
    addedAt: "2026-08-01T10:00:00",
    channel: "online",
  },
  {
    id: "wi2",
    productName: "دفتر ۱۰۰ برگ سیمی",
    sku: "NB-100-SP",
    userName: "پویا رضایی",
    mobile: "09012345678",
    addedAt: "2026-08-02T08:30:00",
    channel: "online",
  },
  {
    id: "wi3",
    productName: "کوله‌پشتی مدرسه",
    sku: "BAG-SCH-01",
    userName: "مریم حسینی",
    mobile: "09370001122",
    addedAt: "2026-07-28T16:20:00",
    channel: "online",
  },
  {
    id: "wi4",
    productName: "مداد رنگی فابر ۲۴تایی",
    sku: "CLR-FAB-24",
    userName: "یلدا قربانی",
    mobile: "09211223344",
    addedAt: "2026-07-30T12:10:00",
    channel: "online",
  },
  {
    id: "wi5",
    productName: "کاغذ A4 هشتاد گرم",
    sku: "PAP-A4-80",
    userName: "سارا محمدی",
    mobile: "09121234567",
    addedAt: "2026-08-02T09:00:00",
    channel: "online",
  },
  {
    id: "wi6",
    productName: "جامدادی پارچه‌ای",
    sku: "CASE-FAB-01",
    userName: "الهام کاظمی",
    mobile: "09021998877",
    addedAt: "2026-07-25T19:40:00",
    channel: "online",
  },
  {
    id: "wi7",
    productName: "ماژیک وایت‌برد",
    sku: "MRK-WB-01",
    userName: "کیان شفیعی",
    mobile: "09126667788",
    addedAt: "2026-07-29T11:15:00",
    channel: "online",
  },
  {
    id: "wi8",
    productName: "کوله‌پشتی مدرسه",
    sku: "BAG-SCH-01",
    userName: "مهدی جعفری",
    mobile: "09354445566",
    addedAt: "2026-08-01T21:00:00",
    channel: "online",
  },
  {
    id: "wi9",
    productName: "خودکار آبی پارسیکار ۰.۷",
    sku: "PEN-PSK-BLU-07",
    userName: "حسین باقری",
    mobile: "09126667788",
    addedAt: "2026-07-27T14:50:00",
    channel: "online",
  },
  {
    id: "wi10",
    productName: "دفتر ۱۰۰ برگ سیمی",
    sku: "NB-100-SP",
    userName: "نازنین احمدی",
    mobile: "09191112233",
    addedAt: "2026-08-02T07:20:00",
    channel: "online",
  },
];

export const wishlistLists: WishlistList[] = [
  {
    id: "wl1",
    userName: "سارا محمدی",
    mobile: "09121234567",
    itemCount: 5,
    updatedAt: "2026-08-02T09:00:00",
  },
  {
    id: "wl2",
    userName: "پویا رضایی",
    mobile: "09012345678",
    itemCount: 3,
    updatedAt: "2026-08-02T08:30:00",
  },
  {
    id: "wl3",
    userName: "مریم حسینی",
    mobile: "09370001122",
    itemCount: 4,
    updatedAt: "2026-07-28T16:20:00",
  },
  {
    id: "wl4",
    userName: "الهام کاظمی",
    mobile: "09021998877",
    itemCount: 2,
    updatedAt: "2026-07-25T19:40:00",
  },
  {
    id: "wl5",
    userName: "کیان شفیعی",
    mobile: "09126667788",
    itemCount: 6,
    updatedAt: "2026-07-29T11:15:00",
  },
];

export const siteAccounts: SiteAccount[] = [
  {
    id: "acc1",
    name: "سارا محمدی",
    mobile: "09121234567",
    email: "sara.m@example.com",
    city: "تهران",
    addressCount: 2,
    status: "active",
    registeredAt: "2026-03-12T10:00:00",
    lastLoginAt: "2026-08-02T08:50:00",
    orderCount: 11,
    hasInstorePurchase: true,
    preferredChannel: "online",
    nearestLocationId: "LOC-VN",
  },
  {
    id: "acc2",
    name: "پویا رضایی",
    mobile: "09012345678",
    city: "تهران",
    addressCount: 1,
    status: "active",
    registeredAt: "2026-01-08T16:45:00",
    lastLoginAt: "2026-08-02T09:05:00",
    orderCount: 8,
    hasInstorePurchase: true,
    preferredChannel: "online",
    nearestLocationId: "LOC-SH",
  },
  {
    id: "acc3",
    name: "مریم حسینی",
    mobile: "09370001122",
    city: "کرج",
    addressCount: 1,
    status: "active",
    registeredAt: "2026-04-14T19:10:00",
    lastLoginAt: "2026-08-01T21:30:00",
    orderCount: 6,
    hasInstorePurchase: false,
    preferredChannel: "online",
  },
  {
    id: "acc4",
    name: "یلدا قربانی",
    mobile: "09211223344",
    city: "تهران",
    addressCount: 1,
    status: "active",
    registeredAt: "2026-06-28T21:05:00",
    lastLoginAt: "2026-08-02T07:10:00",
    orderCount: 5,
    hasInstorePurchase: false,
    preferredChannel: "online",
  },
  {
    id: "acc5",
    name: "رضا کریمی",
    mobile: "09351239876",
    city: "تهران",
    addressCount: 0,
    status: "pending",
    registeredAt: "2026-08-01T12:00:00",
    lastLoginAt: "2026-08-01T12:05:00",
    orderCount: 0,
    hasInstorePurchase: true,
    preferredChannel: "instore",
    nearestLocationId: "LOC-EK",
  },
  {
    id: "acc6",
    name: "الهام کاظمی",
    mobile: "09021998877",
    email: "elham@example.com",
    city: "تهران",
    addressCount: 2,
    status: "active",
    registeredAt: "2026-02-07T20:25:00",
    lastLoginAt: "2026-07-30T18:00:00",
    orderCount: 6,
    hasInstorePurchase: false,
    preferredChannel: "online",
  },
  {
    id: "acc7",
    name: "کیان شفیعی",
    mobile: "09126667788",
    city: "تهران",
    addressCount: 1,
    status: "active",
    registeredAt: "2025-12-19T22:15:00",
    lastLoginAt: "2026-08-01T14:20:00",
    orderCount: 9,
    hasInstorePurchase: false,
    preferredChannel: "online",
  },
  {
    id: "acc8",
    name: "مهدی جعفری",
    mobile: "09354445566",
    city: "تهران",
    addressCount: 1,
    status: "active",
    registeredAt: "2026-07-22T10:05:00",
    lastLoginAt: "2026-08-02T06:00:00",
    orderCount: 5,
    hasInstorePurchase: false,
    preferredChannel: "online",
  },
  {
    id: "acc9",
    name: "نازنین احمدی",
    mobile: "09191112233",
    city: "تهران",
    addressCount: 1,
    status: "active",
    registeredAt: "2026-06-02T12:00:00",
    lastLoginAt: "2026-08-02T10:30:00",
    orderCount: 3,
    hasInstorePurchase: true,
    preferredChannel: "instore",
    nearestLocationId: "LOC-SH",
  },
  {
    id: "acc10",
    name: "حسین باقری",
    mobile: "09125556600",
    city: "تهران",
    addressCount: 1,
    status: "inactive",
    registeredAt: "2026-03-30T17:40:00",
    lastLoginAt: "2026-06-15T09:00:00",
    orderCount: 7,
    hasInstorePurchase: false,
    preferredChannel: "online",
  },
  {
    id: "acc11",
    name: "فرهاد سلیمی",
    mobile: "09125554433",
    city: "تهران",
    addressCount: 0,
    status: "active",
    registeredAt: "2026-05-09T18:00:00",
    lastLoginAt: "2026-08-01T16:00:00",
    orderCount: 4,
    hasInstorePurchase: true,
    preferredChannel: "instore",
    nearestLocationId: "LOC-VN",
  },
  {
    id: "acc12",
    name: "شرکت اداری پارس",
    mobile: "09125556677",
    email: "office@parsadmin.ir",
    city: "تهران",
    addressCount: 3,
    status: "active",
    registeredAt: "2025-12-01T13:00:00",
    lastLoginAt: "2026-07-28T11:00:00",
    orderCount: 10,
    hasInstorePurchase: false,
    preferredChannel: "online",
  },
];

export const cartOwnerTypeLabels: Record<CartOwnerType, string> = {
  registered: "ثبت‌نام‌شده",
  guest: "مهمان",
};
