import { activities as seedActivities } from "@/lib/data/activities";
import { customers as seedCustomers } from "@/lib/data/customers";
import { expenses as seedExpenses } from "@/lib/data/expenses";
import { posSessions as seedPosSessions } from "@/lib/data/pos";
import { products as seedProducts } from "@/lib/data/products";
import { purchases as seedPurchases } from "@/lib/data/purchases";
import {
  saleDrafts as seedDrafts,
  saleQuotations as seedQuotations,
  saleReturns as seedReturns,
  shipments as seedShipments,
} from "@/lib/data/sale-extras";
import { sales as seedSales } from "@/lib/data/sales";
import { stockTransfers as seedTransfers } from "@/lib/data/stock-transfers";
import type {
  ActivityLog,
  Customer,
  Expense,
  LocationId,
  PosSession,
  Product,
  Purchase,
  Sale,
  SaleDocument,
  SaleReturn,
  Shipment,
  StockTransfer,
} from "@/lib/types";

/**
 * هر بار seed تغییر کند این عدد را بالا ببرید تا state ذخیره‌شده در مرورگر
 * کاربران قدیمی دور ریخته و از داده جدید ساخته شود.
 */
export const DEMO_STATE_VERSION = 5;
export const DEMO_STORAGE_KEY = "online-tahrir:demo-state";

/** سبد پارک‌شده صندوق — فروشنده فاکتور را کنار می‌گذارد و مشتری بعدی را حساب می‌کند. */
export interface ParkedCart {
  id: string;
  label: string;
  locationId: LocationId;
  customerId: string;
  customerName: string;
  parkedAt: string;
  lines: { productId: string; quantity: number; unitPrice: number; discount: number }[];
}

export interface DemoState {
  version: number;
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  saleDocuments: SaleDocument[];
  saleReturns: SaleReturn[];
  shipments: Shipment[];
  posSessions: PosSession[];
  parkedCarts: ParkedCart[];
  stockTransfers: StockTransfer[];
  purchases: Purchase[];
  expenses: Expense[];
  activities: ActivityLog[];
}

export function buildSeedState(): DemoState {
  return {
    version: DEMO_STATE_VERSION,
    products: seedProducts,
    customers: seedCustomers,
    sales: seedSales,
    saleDocuments: [...seedDrafts, ...seedQuotations],
    saleReturns: seedReturns,
    shipments: seedShipments,
    posSessions: seedPosSessions,
    parkedCarts: [],
    stockTransfers: seedTransfers,
    purchases: seedPurchases,
    expenses: seedExpenses,
    activities: seedActivities,
  };
}

export function readPersistedState(): DemoState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoState;
    if (parsed?.version !== DEMO_STATE_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function persistState(state: DemoState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // سهمیه پر شده یا حالت خصوصی مرورگر — دمو بدون ماندگاری ادامه می‌دهد
  }
}

export function clearPersistedState() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
  } catch {
    // نادیده
  }
}
