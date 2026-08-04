import { customers } from "@/lib/data/customers";
import type { Channel, LocationId } from "@/lib/types";

export type WalletTxKind = "deposit" | "withdraw";
export type WalletReason =
  | "topup"
  | "order_pay"
  | "refund"
  | "admin"
  | "cashback"
  | "gift";

export type WalletTransaction = {
  id: string;
  date: string;
  customerId: string;
  customerName: string;
  mobile: string;
  kind: WalletTxKind;
  reason: WalletReason;
  amount: number;
  balanceAfter: number;
  locationId: LocationId;
  channel: Channel;
  orderRef?: string;
  note: string;
};

export type WalletBalance = {
  customerId: string;
  name: string;
  mobile: string;
  balance: number;
  updatedAt: string;
};

/** Credit / نسیه — separate from site wallet (wholesale & instore). */
export type CustomerCreditRow = {
  id: string;
  customerId: string;
  name: string;
  mobile: string;
  channel: Channel;
  locationId: LocationId;
  creditLimit: number;
  used: number;
  available: number;
  lastInvoice?: string;
  status: "ok" | "near_limit" | "overdue";
};

export const walletReasonLabels: Record<WalletReason, string> = {
  topup: "شارژ",
  order_pay: "پرداخت سفارش",
  refund: "عودت",
  admin: "تعدیل ادمین",
  cashback: "کش‌بک",
  gift: "هدیه",
};

export const walletReasonColors: Record<WalletReason, string> = {
  topup: "#0f766e",
  order_pay: "#2563eb",
  refund: "#d97706",
  admin: "#64748b",
  cashback: "#7c3aed",
  gift: "#e11d48",
};

export const walletTransactions: WalletTransaction[] = [
  {
    id: "wt1",
    date: "2026-08-02T09:18:00",
    customerId: "c1",
    customerName: "سارا محمدی",
    mobile: "09121234567",
    kind: "withdraw",
    reason: "order_pay",
    amount: 200_000,
    balanceAfter: 850_000,
    locationId: "LOC-ON",
    channel: "online",
    orderRef: "ON-1405-18421",
    note: "پرداخت بخشی از سفارش با کیف پول",
  },
  {
    id: "wt2",
    date: "2026-08-02T10:40:00",
    customerId: "c5",
    customerName: "پویا رضایی",
    mobile: "09012345678",
    kind: "deposit",
    reason: "topup",
    amount: 500_000,
    balanceAfter: 1_250_000,
    locationId: "LOC-ON",
    channel: "online",
    note: "شارژ درگاه",
  },
  {
    id: "wt3",
    date: "2026-08-02T11:50:00",
    customerId: "c10",
    customerName: "مریم حسینی",
    mobile: "09370001122",
    kind: "withdraw",
    reason: "order_pay",
    amount: 150_000,
    balanceAfter: 280_000,
    locationId: "LOC-ON",
    channel: "online",
    orderRef: "ON-1405-18410",
    note: "پرداخت سفارش",
  },
  {
    id: "wt4",
    date: "2026-08-01T16:00:00",
    customerId: "c16",
    customerName: "حسین باقری",
    mobile: "09126667788",
    kind: "deposit",
    reason: "cashback",
    amount: 45_000,
    balanceAfter: 445_000,
    locationId: "LOC-ON",
    channel: "online",
    note: "کش‌بک کمپین",
  },
  {
    id: "wt5",
    date: "2026-08-01T12:20:00",
    customerId: "c22",
    customerName: "الهام کاظمی",
    mobile: "09021998877",
    kind: "deposit",
    reason: "topup",
    amount: 300_000,
    balanceAfter: 620_000,
    locationId: "LOC-ON",
    channel: "online",
    note: "شارژ اپ",
  },
  {
    id: "wt6",
    date: "2026-07-30T18:10:00",
    customerId: "c14",
    customerName: "یلدا قربانی",
    mobile: "09211223344",
    kind: "deposit",
    reason: "gift",
    amount: 100_000,
    balanceAfter: 100_000,
    locationId: "LOC-ON",
    channel: "online",
    note: "هدیه عضویت باشگاه",
  },
  {
    id: "wt7",
    date: "2026-07-29T09:30:00",
    customerId: "c8",
    customerName: "دانشگاه هنر",
    mobile: "02166998877",
    kind: "deposit",
    reason: "topup",
    amount: 2_000_000,
    balanceAfter: 3_400_000,
    locationId: "LOC-ON",
    channel: "online",
    note: "شارژ سازمانی",
  },
  {
    id: "wt8",
    date: "2026-07-28T14:45:00",
    customerId: "c11",
    customerName: "شرکت اداری پارس",
    mobile: "09125556677",
    kind: "withdraw",
    reason: "order_pay",
    amount: 800_000,
    balanceAfter: 1_100_000,
    locationId: "LOC-ON",
    channel: "online",
    orderRef: "ON-1405-18355",
    note: "پرداخت سفارش سازمانی",
  },
  {
    id: "wt9",
    date: "2026-07-27T11:00:00",
    customerId: "c1",
    customerName: "سارا محمدی",
    mobile: "09121234567",
    kind: "deposit",
    reason: "refund",
    amount: 120_000,
    balanceAfter: 1_050_000,
    locationId: "LOC-ON",
    channel: "online",
    orderRef: "ON-1405-18340",
    note: "عودت مرجوعی به کیف پول",
  },
  {
    id: "wt10",
    date: "2026-07-25T10:15:00",
    customerId: "c24",
    customerName: "کیان شفیعی",
    mobile: "09126667788",
    kind: "deposit",
    reason: "topup",
    amount: 250_000,
    balanceAfter: 390_000,
    locationId: "LOC-ON",
    channel: "online",
    note: "شارژ",
  },
  {
    id: "wt11",
    date: "2026-07-24T19:20:00",
    customerId: "c19",
    customerName: "شرکت مهندسی سازه",
    mobile: "09124445566",
    kind: "withdraw",
    reason: "order_pay",
    amount: 450_000,
    balanceAfter: 550_000,
    locationId: "LOC-ON",
    channel: "online",
    orderRef: "ON-1405-18310",
    note: "پرداخت سفارش",
  },
  {
    id: "wt12",
    date: "2026-07-22T08:50:00",
    customerId: "c25",
    customerName: "مهدی جعفری",
    mobile: "09354445566",
    kind: "deposit",
    reason: "admin",
    amount: 50_000,
    balanceAfter: 50_000,
    locationId: "LOC-ON",
    channel: "online",
    note: "شارژ جبرانی پشتیبانی",
  },
  {
    id: "wt13",
    date: "2026-07-20T15:40:00",
    customerId: "c5",
    customerName: "پویا رضایی",
    mobile: "09012345678",
    kind: "withdraw",
    reason: "order_pay",
    amount: 180_000,
    balanceAfter: 750_000,
    locationId: "LOC-ON",
    channel: "online",
    orderRef: "ON-1405-18290",
    note: "پرداخت سفارش",
  },
  {
    id: "wt14",
    date: "2026-07-18T12:05:00",
    customerId: "c10",
    customerName: "مریم حسینی",
    mobile: "09370001122",
    kind: "deposit",
    reason: "topup",
    amount: 200_000,
    balanceAfter: 430_000,
    locationId: "LOC-ON",
    channel: "online",
    note: "شارژ",
  },
];

export const walletBalances: WalletBalance[] = [
  { customerId: "c8", name: "دانشگاه هنر", mobile: "02166998877", balance: 3_400_000, updatedAt: "2026-07-29" },
  { customerId: "c5", name: "پویا رضایی", mobile: "09012345678", balance: 1_250_000, updatedAt: "2026-08-02" },
  { customerId: "c11", name: "شرکت اداری پارس", mobile: "09125556677", balance: 1_100_000, updatedAt: "2026-07-28" },
  { customerId: "c1", name: "سارا محمدی", mobile: "09121234567", balance: 850_000, updatedAt: "2026-08-02" },
  { customerId: "c22", name: "الهام کاظمی", mobile: "09021998877", balance: 620_000, updatedAt: "2026-08-01" },
  { customerId: "c19", name: "شرکت مهندسی سازه", mobile: "09124445566", balance: 550_000, updatedAt: "2026-07-24" },
  { customerId: "c16", name: "حسین باقری", mobile: "09126667788", balance: 445_000, updatedAt: "2026-08-01" },
  { customerId: "c24", name: "کیان شفیعی", mobile: "09126667788", balance: 390_000, updatedAt: "2026-07-25" },
  { customerId: "c10", name: "مریم حسینی", mobile: "09370001122", balance: 280_000, updatedAt: "2026-08-02" },
  { customerId: "c14", name: "یلدا قربانی", mobile: "09211223344", balance: 100_000, updatedAt: "2026-07-30" },
  { customerId: "c25", name: "مهدی جعفری", mobile: "09354445566", balance: 50_000, updatedAt: "2026-07-22" },
];

export const customerCredits: CustomerCreditRow[] = [
  {
    id: "cr1",
    customerId: "c2",
    name: "مدرسه زنده‌یاد بهشتی",
    mobile: "02188776655",
    channel: "wholesale",
    locationId: "LOC-VN",
    creditLimit: 25_000_000,
    used: 12_400_000,
    available: 12_600_000,
    lastInvoice: "ON-1405-18418",
    status: "ok",
  },
  {
    id: "cr2",
    customerId: "c4",
    name: "دفتر فنی آذر",
    mobile: "09197654321",
    channel: "wholesale",
    locationId: "LOC-VN",
    creditLimit: 8_000_000,
    used: 3_200_000,
    available: 4_800_000,
    lastInvoice: "VN-1405-9018",
    status: "ok",
  },
  {
    id: "cr3",
    customerId: "c6",
    name: "فروشگاه کتاب مهر",
    mobile: "09123450987",
    channel: "wholesale",
    locationId: "LOC-SH",
    creditLimit: 15_000_000,
    used: 8_750_000,
    available: 6_250_000,
    status: "near_limit",
  },
  {
    id: "cr4",
    customerId: "c15",
    name: "پخش نوشت‌افزار گلستان",
    mobile: "09127778899",
    channel: "wholesale",
    locationId: "LOC-WH",
    creditLimit: 40_000_000,
    used: 15_200_000,
    available: 24_800_000,
    status: "ok",
  },
  {
    id: "cr5",
    customerId: "c26",
    name: "اداره کل آموزش منطقه ۳",
    mobile: "02188001122",
    channel: "wholesale",
    locationId: "LOC-VN",
    creditLimit: 30_000_000,
    used: 9_800_000,
    available: 20_200_000,
    status: "ok",
  },
  {
    id: "cr6",
    customerId: "c21",
    name: "کتابفروشی دانشجو",
    mobile: "09123334455",
    channel: "wholesale",
    locationId: "LOC-EK",
    creditLimit: 10_000_000,
    used: 4_600_000,
    available: 5_400_000,
    status: "ok",
  },
  {
    id: "cr7",
    customerId: "c13",
    name: "آموزشگاه کنکور آیندگان",
    mobile: "02133884455",
    channel: "wholesale",
    locationId: "LOC-EK",
    creditLimit: 6_000_000,
    used: 2_900_000,
    available: 3_100_000,
    status: "near_limit",
  },
  {
    id: "cr8",
    customerId: "c20",
    name: "فرهاد سلیمی",
    mobile: "09125554433",
    channel: "instore",
    locationId: "LOC-VN",
    creditLimit: 1_500_000,
    used: 180_000,
    available: 1_320_000,
    status: "ok",
  },
];

/** Ensure credit rows resolve against known customers (sanity for demo). */
export function creditCustomerExists(id: string) {
  return customers.some((c) => c.id === id);
}
