"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DEMO_TODAY } from "@/lib/data/home";
import {
  buildSeedState,
  clearPersistedState,
  persistState,
  readPersistedState,
  type DemoState,
  type ParkedCart,
} from "@/lib/demo/state";
import type {
  ActivityLog,
  Channel,
  Customer,
  Expense,
  LocationId,
  PaymentStatus,
  PosSession,
  Product,
  Purchase,
  Sale,
  SaleDocument,
  SaleReturn,
  Shipment,
  ShipmentCarrier,
  StockTransfer,
} from "@/lib/types";

type Updater = (state: DemoState) => DemoState;

export interface SaleLineInput {
  productId: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
}

export interface RecordSaleInput {
  channel: Channel;
  locationId: LocationId;
  customerId?: string;
  customerName: string;
  lines: SaleLineInput[];
  discount?: number;
  paymentStatus?: PaymentStatus;
  /** تفکیک دریافتی برای گزارش Z صندوق */
  payment?: { cash?: number; card?: number; credit?: number };
  note?: string;
  /** برای کانال آنلاین محموله هم ساخته می‌شود */
  carrier?: ShipmentCarrier;
  city?: string;
  sessionId?: string;
}

interface DemoStoreValue extends DemoState {
  hydrated: boolean;
  /** شمارهٔ فاکتور بعدی بر اساس آخرین فاکتور ثبت‌شده */
  nextInvoiceNo: (prefix?: string) => string;
  getProduct: (productId: string) => Product | undefined;
  getStock: (productId: string, locationId: LocationId) => number;
  recordSale: (input: RecordSaleInput) => Sale;
  voidSale: (saleId: string, reason: string) => void;
  recordSaleReturn: (input: {
    saleInvoiceNo: string;
    customer: string;
    channel: Channel;
    locationId: LocationId;
    amount: number;
    itemCount: number;
    reason: string;
    lines?: SaleLineInput[];
  }) => SaleReturn;
  resolveSaleReturn: (id: string, status: "completed" | "rejected") => void;
  parkCart: (cart: Omit<ParkedCart, "id" | "parkedAt">) => void;
  resumeParkedCart: (id: string) => ParkedCart | undefined;
  removeParkedCart: (id: string) => void;
  openSession: (input: {
    locationId: LocationId;
    cashier: string;
    openingFloat: number;
  }) => PosSession;
  closeSession: (sessionId: string, countedCash: number, note?: string) => void;
  saveSaleDocument: (doc: SaleDocument) => void;
  removeSaleDocument: (id: string) => void;
  updateShipment: (id: string, patch: Partial<Shipment>) => void;
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  adjustStock: (
    productId: string,
    locationId: LocationId,
    delta: number,
  ) => void;
  addTransfer: (transfer: StockTransfer) => void;
  updateTransfer: (id: string, patch: Partial<StockTransfer>) => void;
  addPurchase: (purchase: Purchase) => void;
  addExpense: (expense: Expense) => void;
  logActivity: (entry: Omit<ActivityLog, "id" | "at">) => void;
  resetDemo: () => void;
}

const DemoStoreContext = createContext<DemoStoreValue | null>(null);

/**
 * ساعت واقعیِ کاربر روی «امروزِ دمو» سوار می‌شود تا رکوردهای جدید
 * بالای لیست امروز بنشینند و ساعت‌شان منطقی به نظر برسد.
 */
function nowIso() {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${DEMO_TODAY}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

function randomId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

/** شمارهٔ فاکتور بعدی از آخرین بخش عددی شماره‌های موجود ساخته می‌شود */
function nextInvoiceNumber(sales: Sale[]) {
  const numbers = sales
    .map((sale) => Number(/(\d+)$/.exec(sale.invoiceNo)?.[1]))
    .filter((value) => Number.isFinite(value));
  return (numbers.length ? Math.max(...numbers) : 20_000) + 1;
}

function applyStockDelta(
  products: Product[],
  productId: string,
  locationId: LocationId,
  delta: number,
): Product[] {
  return products.map((product) =>
    product.id === productId
      ? {
          ...product,
          stock: {
            ...product.stock,
            [locationId]: Math.max(0, (product.stock[locationId] ?? 0) + delta),
          },
        }
      : product,
  );
}

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(() => buildSeedState());
  const [hydrated, setHydrated] = useState(false);
  const dirty = useRef(false);

  // خواندن state ذخیره‌شده عمداً بعد از mount انجام می‌شود: اگر در رندر اول
  // بخوانیم، HTML سرور (که همیشه seed است) با کلاینت اختلاف پیدا می‌کند.
  useEffect(() => {
    const persisted = readPersistedState();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (persisted) setState(persisted);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || !dirty.current) return;
    persistState(state);
  }, [state, hydrated]);

  const update = useCallback((updater: Updater) => {
    dirty.current = true;
    setState((prev) => updater(prev));
  }, []);

  const value = useMemo<DemoStoreValue>(() => {
    const getProduct = (productId: string) =>
      state.products.find((item) => item.id === productId);

    const pushActivity = (
      draft: DemoState,
      entry: Omit<ActivityLog, "id" | "at">,
    ): DemoState => ({
      ...draft,
      activities: [
        { ...entry, id: randomId("act"), at: nowIso() } as ActivityLog,
        ...draft.activities,
      ].slice(0, 200),
    });

    return {
      ...state,
      hydrated,

      nextInvoiceNo: (prefix = "SL") =>
        `${prefix}-1405-${nextInvoiceNumber(state.sales)}`,

      getProduct,

      getStock: (productId, locationId) =>
        getProduct(productId)?.stock[locationId] ?? 0,

      recordSale: (input) => {
        const gross = input.lines.reduce(
          (sum, line) =>
            sum + line.quantity * line.unitPrice - (line.discount ?? 0),
          0,
        );
        const amount = Math.max(0, gross - (input.discount ?? 0));
        const cost = input.lines.reduce((sum, line) => {
          const product = getProduct(line.productId);
          return sum + line.quantity * (product?.purchasePrice ?? 0);
        }, 0);
        const itemCount = input.lines.reduce(
          (sum, line) => sum + line.quantity,
          0,
        );

        const prefix =
          input.channel === "online"
            ? "ON"
            : input.channel === "wholesale"
              ? "WS"
              : "PS";
        const invoiceNo = `${prefix}-1405-${nextInvoiceNumber(state.sales)}`;

        const sale: Sale = {
          id: randomId("sale"),
          invoiceNo,
          date: nowIso(),
          customer: input.customerName,
          channel: input.channel,
          locationId: input.locationId,
          amount,
          cost,
          paymentStatus: input.paymentStatus ?? "paid",
          itemCount,
          note: input.note,
          ...(input.channel === "online"
            ? { shipmentStatus: "queued" as const }
            : {}),
        };

        update((draft) => {
          let products = draft.products;
          for (const line of input.lines) {
            products = applyStockDelta(
              products,
              line.productId,
              input.locationId,
              -line.quantity,
            );
          }

          const shipments =
            input.channel === "online"
              ? [
                  {
                    id: randomId("shp"),
                    orderNo: `ORD-${invoiceNo.split("-")[1]}`,
                    saleInvoiceNo: invoiceNo,
                    date: nowIso(),
                    customer: input.customerName,
                    fulfillmentLocationId: input.locationId,
                    carrier: input.carrier ?? "courier",
                    status: "queued" as const,
                    amount,
                    city: input.city ?? "تهران",
                  } satisfies Shipment,
                  ...draft.shipments,
                ]
              : draft.shipments;

          const cash = input.payment?.cash ?? 0;
          const card = input.payment?.card ?? 0;
          const credit = input.payment?.credit ?? 0;
          const posSessions = input.sessionId
            ? draft.posSessions.map((session) =>
                session.id === input.sessionId
                  ? {
                      ...session,
                      invoiceCount: session.invoiceCount + 1,
                      cashSales: session.cashSales + cash,
                      cardSales: session.cardSales + card,
                      otherSales: session.otherSales + credit,
                      cashInDrawer: session.cashInDrawer + cash,
                    }
                  : session,
              )
            : draft.posSessions;

          return pushActivity(
            {
              ...draft,
              products,
              shipments,
              posSessions,
              sales: [sale, ...draft.sales],
            },
            {
              user: "کاربر دمو",
              action: "ثبت فروش",
              entity: `فاکتور ${invoiceNo} · ${input.customerName} · ${itemCount} قلم`,
              locationId: input.locationId,
              channel: input.channel,
            },
          );
        });

        return sale;
      },

      voidSale: (saleId, reason) => {
        update((draft) => {
          const sale = draft.sales.find((item) => item.id === saleId);
          if (!sale) return draft;
          return pushActivity(
            { ...draft, sales: draft.sales.filter((item) => item.id !== saleId) },
            {
              user: "کاربر دمو",
              action: "ابطال فاکتور",
              entity: `${sale.invoiceNo} · ${reason}`,
              locationId: sale.locationId,
              channel: sale.channel,
            },
          );
        });
      },

      recordSaleReturn: (input) => {
        const entry: SaleReturn = {
          id: randomId("ret"),
          refNo: `RT-${Math.floor(Math.random() * 9000) + 1000}`,
          date: nowIso(),
          saleInvoiceNo: input.saleInvoiceNo,
          customer: input.customer,
          channel: input.channel,
          locationId: input.locationId,
          amount: input.amount,
          reason: input.reason,
          status: "completed",
          itemCount: input.itemCount,
        };

        update((draft) => {
          let products = draft.products;
          for (const line of input.lines ?? []) {
            products = applyStockDelta(
              products,
              line.productId,
              input.locationId,
              line.quantity,
            );
          }
          return {
            ...draft,
            products,
            saleReturns: [entry, ...draft.saleReturns],
          };
        });

        return entry;
      },

      resolveSaleReturn: (id, status) => {
        update((draft) => ({
          ...draft,
          saleReturns: draft.saleReturns.map((item) =>
            item.id === id ? { ...item, status } : item,
          ),
        }));
      },

      parkCart: (cart) => {
        update((draft) => ({
          ...draft,
          parkedCarts: [
            { ...cart, id: randomId("park"), parkedAt: nowIso() },
            ...draft.parkedCarts,
          ],
        }));
      },

      resumeParkedCart: (id) => {
        const cart = state.parkedCarts.find((item) => item.id === id);
        if (cart) {
          update((draft) => ({
            ...draft,
            parkedCarts: draft.parkedCarts.filter((item) => item.id !== id),
          }));
        }
        return cart;
      },

      removeParkedCart: (id) => {
        update((draft) => ({
          ...draft,
          parkedCarts: draft.parkedCarts.filter((item) => item.id !== id),
        }));
      },

      openSession: (input) => {
        const session: PosSession = {
          id: randomId("pos"),
          locationId: input.locationId,
          cashier: input.cashier,
          openedAt: nowIso(),
          status: "open",
          openingFloat: input.openingFloat,
          cashSales: 0,
          cardSales: 0,
          otherSales: 0,
          cashInDrawer: input.openingFloat,
          invoiceCount: 0,
        };
        update((draft) => ({
          ...draft,
          posSessions: [session, ...draft.posSessions],
        }));
        return session;
      },

      closeSession: (sessionId, countedCash, note) => {
        update((draft) => ({
          ...draft,
          posSessions: draft.posSessions.map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  status: "closed" as const,
                  closedAt: nowIso(),
                  cashInDrawer: countedCash,
                  note,
                }
              : session,
          ),
        }));
      },

      saveSaleDocument: (doc) => {
        update((draft) => ({
          ...draft,
          saleDocuments: [
            doc,
            ...draft.saleDocuments.filter((item) => item.id !== doc.id),
          ],
        }));
      },

      removeSaleDocument: (id) => {
        update((draft) => ({
          ...draft,
          saleDocuments: draft.saleDocuments.filter((item) => item.id !== id),
        }));
      },

      updateShipment: (id, patch) => {
        update((draft) => ({
          ...draft,
          shipments: draft.shipments.map((shipment) =>
            shipment.id === id ? { ...shipment, ...patch } : shipment,
          ),
          sales: patch.status
            ? draft.sales.map((sale) => {
                const shipment = draft.shipments.find(
                  (item) => item.id === id,
                );
                return shipment && sale.invoiceNo === shipment.saleInvoiceNo
                  ? { ...sale, shipmentStatus: patch.status }
                  : sale;
              })
            : draft.sales,
        }));
      },

      addCustomer: (customer) => {
        update((draft) => ({
          ...draft,
          customers: [customer, ...draft.customers],
        }));
      },

      updateCustomer: (id, patch) => {
        update((draft) => ({
          ...draft,
          customers: draft.customers.map((customer) =>
            customer.id === id ? { ...customer, ...patch } : customer,
          ),
        }));
      },

      addProduct: (product) => {
        update((draft) => ({
          ...draft,
          products: [product, ...draft.products],
        }));
      },

      updateProduct: (id, patch) => {
        update((draft) => ({
          ...draft,
          products: draft.products.map((product) =>
            product.id === id ? { ...product, ...patch } : product,
          ),
        }));
      },

      adjustStock: (productId, locationId, delta) => {
        update((draft) => ({
          ...draft,
          products: applyStockDelta(draft.products, productId, locationId, delta),
        }));
      },

      addTransfer: (transfer) => {
        update((draft) => ({
          ...draft,
          stockTransfers: [transfer, ...draft.stockTransfers],
        }));
      },

      updateTransfer: (id, patch) => {
        update((draft) => {
          const target = draft.stockTransfers.find((item) => item.id === id);
          let products = draft.products;
          // وقتی حواله «تحویل شد» می‌شود موجودی واقعاً بین دو محل جابه‌جا می‌شود
          if (target && patch.status === "received" && target.status !== "received") {
            for (const line of target.items) {
              products = applyStockDelta(
                products,
                line.productId,
                target.fromLocationId,
                -line.quantity,
              );
              products = applyStockDelta(
                products,
                line.productId,
                target.toLocationId,
                line.quantity,
              );
            }
          }
          return {
            ...draft,
            products,
            stockTransfers: draft.stockTransfers.map((item) =>
              item.id === id ? { ...item, ...patch } : item,
            ),
          };
        });
      },

      addPurchase: (purchase) => {
        update((draft) => {
          let products = draft.products;
          if (purchase.status === "received") {
            for (const line of purchase.items) {
              products = applyStockDelta(
                products,
                line.productId,
                purchase.locationId,
                line.quantity,
              );
            }
          }
          return {
            ...draft,
            products,
            purchases: [purchase, ...draft.purchases],
          };
        });
      },

      addExpense: (expense) => {
        update((draft) => ({
          ...draft,
          expenses: [expense, ...draft.expenses],
        }));
      },

      logActivity: (entry) => {
        update((draft) => pushActivity(draft, entry));
      },

      resetDemo: () => {
        clearPersistedState();
        dirty.current = false;
        setState(buildSeedState());
      },
    };
  }, [state, hydrated, update]);

  return (
    <DemoStoreContext.Provider value={value}>
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error("useDemoStore must be used within DemoStoreProvider");
  }
  return ctx;
}
