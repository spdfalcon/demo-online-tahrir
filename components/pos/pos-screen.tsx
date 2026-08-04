"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Banknote,
  CreditCard,
  Delete,
  Keyboard,
  Minus,
  Pause,
  Play,
  Plus,
  Printer,
  RotateCcw,
  ScanBarcode,
  ShoppingBag,
  TriangleAlert,
  UserPlus,
  Wallet,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { PosReceipt, type ReceiptData } from "@/components/pos/pos-receipt";
import { ProductThumb } from "@/components/products/product-thumb";
import { categories } from "@/lib/data/catalog";
import { getLocationName } from "@/lib/data/locations";
import { usePersona } from "@/lib/demo/persona";
import { useDemoStore } from "@/lib/demo/store";
import { useToast } from "@/lib/demo/toast";
import type { LocationId, PaymentStatus, Product } from "@/lib/types";
import { formatJalaliDateTime, formatMoney, formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type CartLine = {
  productId: string;
  quantity: number;
  unitPrice: number;
  lineDiscount: number;
};

type DialogKind =
  | "none"
  | "pay"
  | "park"
  | "parked"
  | "closeShift"
  | "receipt"
  | "shortcuts";

const STORE_LOCATIONS: LocationId[] = ["LOC-VN", "LOC-EK", "LOC-SH"];
const CASH_CHIPS = [200_000, 500_000, 1_000_000, 2_000_000, 5_000_000];

export function PosScreen() {
  const store = useDemoStore();
  const { persona } = usePersona();
  const toast = useToast();

  const [locationId, setLocationId] = useState<LocationId>(
    persona.lockedLocationId && STORE_LOCATIONS.includes(persona.lockedLocationId)
      ? persona.lockedLocationId
      : "LOC-VN",
  );
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerId, setCustomerId] = useState("walkin");
  const [discountMode, setDiscountMode] = useState<"amount" | "percent">("amount");
  const [discountValue, setDiscountValue] = useState(0);
  const [dialog, setDialog] = useState<DialogKind>("none");
  const [payCash, setPayCash] = useState(0);
  const [payCard, setPayCard] = useState(0);
  const [payCredit, setPayCredit] = useState(0);
  const [parkLabel, setParkLabel] = useState("");
  const [countedCash, setCountedCash] = useState(0);
  const [openingFloat, setOpeningFloat] = useState(2_000_000);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);

  const session = useMemo(
    () =>
      store.posSessions.find(
        (item) => item.status === "open" && item.locationId === locationId,
      ),
    [store.posSessions, locationId],
  );

  const cashier = session?.cashier ?? persona.name;

  /* ---------------------------------------------------------------- */
  /* سبد                                                               */
  /* ---------------------------------------------------------------- */

  const lines = useMemo(
    () =>
      cart
        .map((line) => {
          const product = store.products.find(
            (item) => item.id === line.productId,
          );
          return product ? { ...line, product } : null;
        })
        .filter(Boolean) as Array<CartLine & { product: Product }>,
    [cart, store.products],
  );

  const subtotal = lines.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice - line.lineDiscount,
    0,
  );
  const discount =
    discountMode === "percent"
      ? Math.round((subtotal * Math.min(discountValue, 100)) / 100)
      : Math.min(discountValue, subtotal);
  const total = Math.max(0, subtotal - discount);
  // قیمت‌ها شامل مالیات است؛ سهم مالیات فقط برای نمایش تفکیک می‌شود
  const containedTax = Math.round(total - total / 1.09);

  const paid = payCash + payCard + payCredit;
  const remaining = Math.max(0, total - paid);
  const change = Math.max(0, payCash + payCard - total);

  const addProduct = useCallback(
    (product: Product) => {
      const available = product.stock[locationId] ?? 0;
      setCart((prev) => {
        const existing = prev.find((line) => line.productId === product.id);
        const nextQty = (existing?.quantity ?? 0) + 1;
        if (available > 0 && nextQty > available) {
          toast.toast({
            title: "موجودی شعبه کافی نیست",
            description: `${product.name} — موجودی ${getLocationName(locationId)}: ${formatNumber(available)}`,
            variant: "warning",
          });
        }
        if (existing) {
          return prev.map((line) =>
            line.productId === product.id
              ? { ...line, quantity: nextQty }
              : line,
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            quantity: 1,
            unitPrice: product.sellPrice,
            lineDiscount: 0,
          },
        ];
      });
    },
    [locationId, toast],
  );

  const updateLine = (productId: string, patch: Partial<CartLine>) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.productId === productId ? { ...line, ...patch } : line,
        )
        .filter((line) => line.quantity > 0),
    );
  };

  const removeLine = (productId: string) => {
    setCart((prev) => prev.filter((line) => line.productId !== productId));
  };

  const clearCart = useCallback(() => {
    setCart([]);
    setDiscountValue(0);
    setCustomerId("walkin");
  }, []);

  /* ---------------------------------------------------------------- */
  /* کاتالوگ + بارکد                                                   */
  /* ---------------------------------------------------------------- */

  const catalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.products
      .filter((product) => {
        if (product.status !== "active" || product.notForSale) return false;
        if (categoryId !== "all" && product.categoryId !== categoryId)
          return false;
        if (!q) return true;
        return (
          product.name.toLowerCase().includes(q) ||
          product.sku.toLowerCase().includes(q) ||
          product.barcode.includes(q)
        );
      })
      .slice(0, 40);
  }, [store.products, query, categoryId]);

  /** اسکنر بارکد مثل کیبورد تایپ می‌کند و آخرش Enter می‌زند */
  const submitScan = () => {
    const code = query.trim();
    if (!code) return;
    const exact = store.products.find(
      (product) => product.barcode === code || product.sku.toLowerCase() === code.toLowerCase(),
    );
    const target = exact ?? (catalog.length === 1 ? catalog[0] : undefined);
    if (target) {
      addProduct(target);
      setQuery("");
      return;
    }
    toast.toast({
      title: "کالایی با این بارکد پیدا نشد",
      description: code,
      variant: "warning",
    });
  };

  /* ---------------------------------------------------------------- */
  /* پرداخت و ثبت                                                      */
  /* ---------------------------------------------------------------- */

  const openPayment = useCallback(() => {
    if (cart.length === 0) {
      toast.toast({ title: "سبد خالی است", variant: "warning" });
      return;
    }
    setPayCash(total);
    setPayCard(0);
    setPayCredit(0);
    setDialog("pay");
  }, [cart.length, total, toast]);

  const customer = store.customers.find((item) => item.id === customerId);
  const customerName = customer
    ? (customer.businessName ?? `${customer.name} ${customer.lastName ?? ""}`.trim())
    : "مشتری حضوری";

  const finishSale = () => {
    if (!session) return;
    const paymentStatus: PaymentStatus =
      payCredit > 0 ? (payCash + payCard > 0 ? "partial" : "credit") : "paid";

    const sale = store.recordSale({
      channel: "instore",
      locationId,
      customerId: customer?.id,
      customerName,
      lines: lines.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        discount: line.lineDiscount,
      })),
      discount,
      paymentStatus,
      payment: {
        cash: Math.min(payCash, total),
        card: payCard,
        credit: payCredit,
      },
      sessionId: session.id,
    });

    setReceipt({
      invoiceNo: sale.invoiceNo,
      date: sale.date,
      locationId,
      cashier,
      customerName,
      lines: lines.map((line) => ({
        name: line.product.name,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        lineDiscount: line.lineDiscount,
      })),
      subtotal,
      discount,
      tax: containedTax,
      total,
      paidCash: Math.min(payCash, total),
      paidCard: payCard,
      paidCredit: payCredit,
      change,
    });

    clearCart();
    setDialog("receipt");
    toast.success(
      `فاکتور ${sale.invoiceNo} ثبت شد`,
      `${formatMoney(total)} · ${getLocationName(locationId)}`,
    );
  };

  /* ---------------------------------------------------------------- */
  /* پارک فاکتور                                                       */
  /* ---------------------------------------------------------------- */

  const parkCart = useCallback(() => {
    if (cart.length === 0) {
      toast.toast({ title: "سبد خالی است", variant: "warning" });
      return;
    }
    setParkLabel(`مشتری ${formatNumber(store.parkedCarts.length + 1)}`);
    setDialog("park");
  }, [cart.length, store.parkedCarts.length, toast]);

  const confirmPark = () => {
    store.parkCart({
      label: parkLabel || "بدون نام",
      locationId,
      customerId,
      customerName,
      lines: cart.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        discount: line.lineDiscount,
      })),
    });
    clearCart();
    setDialog("none");
    toast.info("فاکتور پارک شد", "با F9 دوباره بازش کنید");
  };

  const resumeCart = (id: string) => {
    const parked = store.resumeParkedCart(id);
    if (!parked) return;
    setCart(
      parked.lines.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        lineDiscount: line.discount,
      })),
    );
    setCustomerId(parked.customerId);
    setDialog("none");
    toast.info(`فاکتور «${parked.label}» بازیابی شد`);
  };

  /* ---------------------------------------------------------------- */
  /* میانبرهای کیبورد                                                  */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "F2") {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      } else if (event.key === "F4") {
        event.preventDefault();
        openPayment();
      } else if (event.key === "F8") {
        event.preventDefault();
        parkCart();
      } else if (event.key === "F9") {
        event.preventDefault();
        setDialog("parked");
      } else if (event.key === "F1") {
        event.preventDefault();
        setDialog("shortcuts");
      } else if (event.key === "Delete" && event.ctrlKey) {
        event.preventDefault();
        clearCart();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openPayment, parkCart, clearCart]);

  /* ---------------------------------------------------------------- */
  /* شیفت بسته → صفحه باز کردن صندوق                                   */
  /* ---------------------------------------------------------------- */

  if (!session) {
    return (
      <div className="app-canvas flex h-dvh flex-col items-center justify-center gap-4 p-6 text-slate-900">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Play className="size-5" />
            </span>
            <div>
              <h1 className="text-base font-semibold">باز کردن صندوق</h1>
              <p className="text-xs text-slate-500">
                برای شروع فروش، شیفت را با موجودی اولیه باز کنید
              </p>
            </div>
          </div>

          <label className="mb-3 block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              شعبه
            </span>
            <select
              value={locationId}
              onChange={(event) =>
                setLocationId(event.target.value as LocationId)
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              {STORE_LOCATIONS.map((id) => (
                <option key={id} value={id}>
                  {getLocationName(id)}
                </option>
              ))}
            </select>
          </label>

          <label className="mb-4 block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              موجودی اولیه صندوق (تومان)
            </span>
            <input
              type="number"
              value={openingFloat}
              onChange={(event) =>
                setOpeningFloat(Number(event.target.value) || 0)
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-left text-sm tabular-nums"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              store.openSession({
                locationId,
                cashier: persona.name,
                openingFloat,
              });
              toast.success(
                "صندوق باز شد",
                `${getLocationName(locationId)} · ${formatMoney(openingFloat)}`,
              );
            }}
            className="h-11 w-full rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800"
          >
            باز کردن شیفت
          </button>

          <Link
            href="/pos"
            className="mt-3 block text-center text-xs text-slate-500 hover:text-slate-700"
          >
            بازگشت به لیست صندوق‌ها
          </Link>
        </div>
      </div>
    );
  }

  const shiftSales = store.sales.filter(
    (sale) =>
      sale.channel === "instore" &&
      sale.locationId === locationId &&
      sale.date.startsWith(session.openedAt.slice(0, 10)),
  );

  return (
    <div className="app-canvas flex h-dvh flex-col text-slate-900">
      {/* ------------------------------- هدر ------------------------------- */}
      <header className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-3 py-2.5 print:hidden">
        <Link
          href="/pos"
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-sm text-slate-700 hover:bg-slate-50"
        >
          <ArrowRight className="size-4" />
          <span className="hidden sm:inline">لیست صندوق</span>
        </Link>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            صندوق {getLocationName(locationId)}
          </p>
          <p className="truncate text-[11px] text-slate-500">
            {cashier} · باز از {formatJalaliDateTime(session.openedAt)} ·{" "}
            {formatNumber(session.invoiceCount)} فاکتور
          </p>
        </div>

        <select
          value={locationId}
          disabled={Boolean(persona.lockedLocationId)}
          onChange={(event) => setLocationId(event.target.value as LocationId)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm disabled:opacity-60"
        >
          {STORE_LOCATIONS.map((id) => (
            <option key={id} value={id}>
              {getLocationName(id)}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setDialog("parked")}
          className="relative inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          title="فاکتورهای پارک‌شده — F9"
        >
          <Pause className="size-3.5" />
          پارک‌شده
          {store.parkedCarts.length > 0 && (
            <span className="inline-flex min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
              {formatNumber(store.parkedCarts.length)}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setCountedCash(session.cashInDrawer);
            setDialog("closeShift");
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
        >
          بستن صندوق
        </button>

        <button
          type="button"
          onClick={() => setDialog("shortcuts")}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
          title="میانبرها — F1"
        >
          <Keyboard className="size-4" />
        </button>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[1.45fr_1fr]">
        {/* --------------------------- کاتالوگ --------------------------- */}
        <section className="flex min-h-0 flex-col border-l border-slate-200 bg-white">
          <div className="space-y-2 border-b border-slate-100 p-3">
            <label className="relative block">
              <ScanBarcode className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-teal-600" />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    submitScan();
                  }
                }}
                placeholder="بارکد را اسکن کنید یا نام / SKU بنویسید — F2"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-10 pl-3 text-sm outline-none focus:border-teal-600 focus:bg-white"
                autoFocus
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute top-1/2 left-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>

            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              <CategoryChip
                active={categoryId === "all"}
                onClick={() => setCategoryId("all")}
                label="همه"
              />
              {categories.map((category) => (
                <CategoryChip
                  key={category.id}
                  active={categoryId === category.id}
                  onClick={() => setCategoryId(category.id)}
                  label={category.name}
                />
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {catalog.length === 0 ? (
              <p className="py-16 text-center text-sm text-slate-500">
                کالایی با این فیلتر پیدا نشد.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                {catalog.map((product) => {
                  const available = product.stock[locationId] ?? 0;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => addProduct(product)}
                      className={cn(
                        "rounded-xl border p-3 text-right transition",
                        available > 0
                          ? "border-slate-200 bg-slate-50 hover:border-teal-500 hover:bg-teal-50/50"
                          : "border-rose-100 bg-rose-50/40 hover:border-rose-300",
                      )}
                    >
                      <div className="mb-2 flex items-start justify-between">
                        <ProductThumb product={product} className="size-10" />
                        <span
                          className={cn(
                            "rounded-md px-1.5 py-0.5 text-[10px] font-medium tabular-nums",
                            available > product.minStock / 2
                              ? "bg-emerald-50 text-emerald-700"
                              : available > 0
                                ? "bg-amber-50 text-amber-700"
                                : "bg-rose-100 text-rose-700",
                          )}
                        >
                          {available > 0 ? formatNumber(available) : "ناموجود"}
                        </span>
                      </div>
                      <p className="line-clamp-2 text-sm font-medium text-slate-800">
                        {product.name}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {product.sku}
                      </p>
                      <p className="mt-2 text-sm font-semibold tabular-nums text-teal-800">
                        {formatMoney(product.sellPrice, false)}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="hidden items-center gap-3 border-t border-slate-100 px-3 py-2 text-[11px] text-slate-500 lg:flex">
            <ShortcutHint keys="F2" label="جستجو" />
            <ShortcutHint keys="F4" label="پرداخت" />
            <ShortcutHint keys="F8" label="پارک" />
            <ShortcutHint keys="F9" label="بازیابی" />
            <ShortcutHint keys="F1" label="راهنما" />
          </div>
        </section>

        {/* ----------------------------- سبد ----------------------------- */}
        <aside className="flex min-h-0 flex-col bg-slate-50">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-white p-3">
            <select
              value={customerId}
              onChange={(event) => setCustomerId(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="walkin">مشتری حضوری (بدون پرونده)</option>
              {store.customers.slice(0, 40).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.businessName ??
                    `${item.name} ${item.lastName ?? ""}`.trim()}
                </option>
              ))}
            </select>
            <Link
              href="/contacts"
              className="inline-flex size-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              title="مشتری جدید"
            >
              <UserPlus className="size-4" />
            </Link>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
              <ShoppingBag className="size-4 text-teal-700" />
              سبد فروش
              <span className="text-xs font-normal text-slate-500">
                ({formatNumber(lines.length)} قلم ·{" "}
                {formatNumber(lines.reduce((s, l) => s + l.quantity, 0))} عدد)
              </span>
            </div>

            {lines.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
                بارکد کالا را اسکن کنید یا از کاتالوگ انتخاب کنید
              </p>
            ) : (
              <div className="space-y-2">
                {lines.map((line) => {
                  const available = line.product.stock[locationId] ?? 0;
                  const over = line.quantity > available;
                  return (
                    <div
                      key={line.productId}
                      className={cn(
                        "rounded-xl border bg-white p-3",
                        over ? "border-amber-300" : "border-slate-200",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-800">
                            {line.product.name}
                          </p>
                          <p className="text-xs tabular-nums text-slate-500">
                            {formatMoney(line.unitPrice, false)} × موجودی{" "}
                            {formatNumber(available)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeLine(line.productId)}
                          className="text-slate-400 hover:text-rose-600"
                          aria-label="حذف"
                        >
                          <X className="size-4" />
                        </button>
                      </div>

                      {over && (
                        <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] text-amber-700">
                          <TriangleAlert className="size-3" />
                          بیش از موجودی شعبه — نیاز به حواله از انبار
                        </p>
                      )}

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-lg border border-slate-200">
                          <button
                            type="button"
                            onClick={() =>
                              updateLine(line.productId, {
                                quantity: line.quantity - 1,
                              })
                            }
                            className="px-2 py-1 text-slate-600 hover:bg-slate-50"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <input
                            value={line.quantity}
                            onChange={(event) =>
                              updateLine(line.productId, {
                                quantity: Math.max(
                                  0,
                                  Number(event.target.value) || 0,
                                ),
                              })
                            }
                            className="w-10 border-x border-slate-200 py-1 text-center text-sm tabular-nums outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateLine(line.productId, {
                                quantity: line.quantity + 1,
                              })
                            }
                            className="px-2 py-1 text-slate-600 hover:bg-slate-50"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>

                        <label className="flex items-center gap-1 text-[11px] text-slate-500">
                          تخفیف
                          <input
                            type="number"
                            min={0}
                            value={line.lineDiscount}
                            onChange={(event) =>
                              updateLine(line.productId, {
                                lineDiscount: Math.max(
                                  0,
                                  Number(event.target.value) || 0,
                                ),
                              })
                            }
                            className="h-7 w-20 rounded-md border border-slate-200 px-1.5 text-left tabular-nums"
                          />
                        </label>

                        <span className="text-sm font-semibold tabular-nums text-slate-900">
                          {formatMoney(
                            line.quantity * line.unitPrice - line.lineDiscount,
                            false,
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-2.5 border-t border-slate-200 bg-white p-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600">تخفیف فاکتور</span>
              <div className="inline-flex rounded-lg border border-slate-200 p-0.5">
                {(["amount", "percent"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDiscountMode(mode)}
                    className={cn(
                      "rounded-md px-2 py-1 text-[11px] font-medium",
                      discountMode === mode
                        ? "bg-teal-700 text-white"
                        : "text-slate-600",
                    )}
                  >
                    {mode === "amount" ? "تومان" : "درصد"}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={0}
                value={discountValue}
                onChange={(event) =>
                  setDiscountValue(Math.max(0, Number(event.target.value) || 0))
                }
                className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 px-2 text-left text-sm tabular-nums"
              />
            </div>

            <div className="space-y-1 text-sm">
              <Line label="جمع اقلام" value={formatMoney(subtotal)} />
              {discount > 0 && (
                <Line
                  label="تخفیف"
                  value={`−${formatMoney(discount)}`}
                  tone="rose"
                />
              )}
              <Line
                label="شامل مالیات ۹٪"
                value={formatMoney(containedTax)}
                muted
              />
              <div className="flex justify-between border-t border-slate-100 pt-1.5 text-base font-bold text-slate-900">
                <span>قابل پرداخت</span>
                <span className="tabular-nums">{formatMoney(total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-[1fr_auto_auto] gap-2">
              <button
                type="button"
                onClick={openPayment}
                disabled={lines.length === 0}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Wallet className="size-4" />
                پرداخت (F4)
              </button>
              <button
                type="button"
                onClick={parkCart}
                className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
                title="پارک فاکتور — F8"
              >
                <Pause className="size-4" />
              </button>
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
                title="خالی کردن سبد — Ctrl+Delete"
              >
                <Delete className="size-4" />
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* ---------------------------- پرداخت ---------------------------- */}
      <Modal
        open={dialog === "pay"}
        onClose={() => setDialog("none")}
        title={`پرداخت — ${formatMoney(total)}`}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <PayInput
              label="نقد"
              icon={Banknote}
              value={payCash}
              onChange={setPayCash}
            />
            <PayInput
              label="کارت‌خوان"
              icon={CreditCard}
              value={payCard}
              onChange={setPayCard}
            />
            <PayInput
              label="نسیه / اعتباری"
              icon={Wallet}
              value={payCredit}
              onChange={setPayCredit}
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CASH_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setPayCash((prev) => prev + chip)}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs tabular-nums text-slate-600 hover:bg-slate-50"
              >
                +{formatMoney(chip, false)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPayCash(total);
                setPayCard(0);
                setPayCredit(0);
              }}
              className="rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-700"
            >
              مبلغ دقیق
            </button>
            <button
              type="button"
              onClick={() => {
                setPayCash(0);
                setPayCard(total);
                setPayCredit(0);
              }}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
            >
              همه با کارت
            </button>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-sm">
            <Line label="مبلغ فاکتور" value={formatMoney(total)} />
            <Line label="دریافتی" value={formatMoney(paid)} />
            {remaining > 0 ? (
              <Line
                label="مانده"
                value={formatMoney(remaining)}
                tone="rose"
              />
            ) : (
              <Line
                label="باقی‌مانده مشتری"
                value={formatMoney(change)}
                tone="emerald"
              />
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={finishSale}
              disabled={remaining > 0 && payCredit === 0}
              className="h-11 flex-1 rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ثبت فروش و چاپ رسید
            </button>
            <button
              type="button"
              onClick={() => setDialog("none")}
              className="h-11 rounded-xl border border-slate-200 px-4 text-sm text-slate-600 hover:bg-slate-50"
            >
              انصراف
            </button>
          </div>
          {remaining > 0 && payCredit === 0 && (
            <p className="text-xs text-rose-600">
              مبلغ دریافتی کمتر از فاکتور است — یا مبلغ را کامل کنید یا مانده را
              روی «نسیه / اعتباری» بگذارید.
            </p>
          )}
        </div>
      </Modal>

      {/* ----------------------------- رسید ----------------------------- */}
      <Modal
        open={dialog === "receipt"}
        onClose={() => setDialog("none")}
        title="رسید فروش"
      >
        {receipt && (
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200">
              <PosReceipt data={receipt} />
            </div>
            <div className="flex gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800"
              >
                <Printer className="size-4" />
                چاپ رسید
              </button>
              <button
                type="button"
                onClick={() => {
                  setDialog("none");
                  searchRef.current?.focus();
                }}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm text-slate-600 hover:bg-slate-50"
              >
                فروش بعدی
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* --------------------------- پارک کردن --------------------------- */}
      <Modal
        open={dialog === "park"}
        onClose={() => setDialog("none")}
        title="پارک فاکتور"
      >
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            سبد فعلی کنار گذاشته می‌شود تا مشتری بعدی را حساب کنید. با F9
            برمی‌گردد.
          </p>
          <input
            value={parkLabel}
            onChange={(event) => setParkLabel(event.target.value)}
            placeholder="برچسب — مثلاً «خانم رضایی، منتظر کارت»"
            className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
          <button
            type="button"
            onClick={confirmPark}
            className="h-11 w-full rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800"
          >
            پارک کن
          </button>
        </div>
      </Modal>

      {/* ------------------------ فاکتورهای پارک‌شده ------------------------ */}
      <Modal
        open={dialog === "parked"}
        onClose={() => setDialog("none")}
        title={`فاکتورهای پارک‌شده (${formatNumber(store.parkedCarts.length)})`}
      >
        {store.parkedCarts.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            فاکتور پارک‌شده‌ای وجود ندارد.
          </p>
        ) : (
          <div className="space-y-2">
            {store.parkedCarts.map((parked) => {
              const value = parked.lines.reduce(
                (sum, line) => sum + line.quantity * line.unitPrice - line.discount,
                0,
              );
              return (
                <div
                  key={parked.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {parked.label}
                    </p>
                    <p className="text-xs text-slate-500">
                      {getLocationName(parked.locationId)} ·{" "}
                      {formatNumber(parked.lines.length)} قلم ·{" "}
                      {formatMoney(value)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => resumeCart(parked.id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3 text-xs font-medium text-white hover:bg-teal-800"
                  >
                    <Play className="size-3.5" />
                    بازیابی
                  </button>
                  <button
                    type="button"
                    onClick={() => store.removeParkedCart(parked.id)}
                    className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600"
                    aria-label="حذف"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      {/* --------------------------- بستن صندوق --------------------------- */}
      <Modal
        open={dialog === "closeShift"}
        onClose={() => setDialog("none")}
        title="بستن صندوق و گزارش Z"
      >
        <div className="print-area space-y-3">
          <div className="rounded-xl border border-slate-200 p-3 text-sm">
            <p className="mb-2 font-semibold">
              {getLocationName(locationId)} · {cashier}
            </p>
            <Line
              label="موجودی اولیه"
              value={formatMoney(session.openingFloat)}
            />
            <Line label="فروش نقدی" value={formatMoney(session.cashSales)} />
            <Line label="فروش کارتی" value={formatMoney(session.cardSales)} />
            <Line label="سایر" value={formatMoney(session.otherSales)} />
            <Line
              label="تعداد فاکتور شیفت"
              value={formatNumber(session.invoiceCount)}
            />
            <div className="mt-1 flex justify-between border-t border-slate-100 pt-1.5 font-semibold">
              <span>موجودی مورد انتظار صندوق</span>
              <span className="tabular-nums">
                {formatMoney(session.openingFloat + session.cashSales)}
              </span>
            </div>
          </div>

          <label className="block text-sm print:hidden">
            <span className="mb-1 block text-xs font-medium text-slate-600">
              مبلغ شمرده‌شده در صندوق (تومان)
            </span>
            <input
              type="number"
              value={countedCash}
              onChange={(event) =>
                setCountedCash(Number(event.target.value) || 0)
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-left text-sm tabular-nums"
            />
          </label>

          {(() => {
            const expected = session.openingFloat + session.cashSales;
            const diff = countedCash - expected;
            return (
              <div
                className={cn(
                  "rounded-xl px-3 py-2 text-sm",
                  diff === 0
                    ? "bg-emerald-50 text-emerald-800"
                    : diff > 0
                      ? "bg-sky-50 text-sky-800"
                      : "bg-rose-50 text-rose-800",
                )}
              >
                {diff === 0
                  ? "صندوق تراز است."
                  : diff > 0
                    ? `اضافه صندوق: ${formatMoney(diff)}`
                    : `کسری صندوق: ${formatMoney(Math.abs(diff))}`}
              </div>
            );
          })()}

          <div className="flex gap-2 print:hidden">
            <button
              type="button"
              onClick={() => {
                const expected = session.openingFloat + session.cashSales;
                const diff = countedCash - expected;
                store.closeSession(
                  session.id,
                  countedCash,
                  diff === 0
                    ? undefined
                    : diff > 0
                      ? `اضافه ${formatMoney(diff)}`
                      : `کسری ${formatMoney(Math.abs(diff))}`,
                );
                setDialog("none");
                toast.success("صندوق بسته شد", "گزارش Z ثبت شد");
              }}
              className="h-11 flex-1 rounded-xl bg-rose-700 text-sm font-semibold text-white hover:bg-rose-800"
            >
              بستن شیفت
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm text-slate-600 hover:bg-slate-50"
            >
              <Printer className="size-4" />
              چاپ
            </button>
          </div>
        </div>
      </Modal>

      {/* ---------------------------- میانبرها ---------------------------- */}
      <Modal
        open={dialog === "shortcuts"}
        onClose={() => setDialog("none")}
        title="میانبرهای صندوق"
      >
        <div className="space-y-2 text-sm">
          {[
            ["F1", "همین راهنما"],
            ["F2", "رفتن به کادر بارکد / جستجو"],
            ["F4", "باز کردن پنجره پرداخت"],
            ["F8", "پارک کردن فاکتور جاری"],
            ["F9", "لیست فاکتورهای پارک‌شده"],
            ["Ctrl + Delete", "خالی کردن سبد"],
            ["Enter در کادر بارکد", "افزودن کالای اسکن‌شده"],
            ["Esc", "بستن پنجره"],
          ].map(([keys, label]) => (
            <div
              key={keys}
              className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
            >
              <span className="text-slate-600">{label}</span>
              <kbd className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-700">
                {keys}
              </kbd>
            </div>
          ))}
        </div>
      </Modal>

      {/* ------------------- فاکتورهای اخیر همین شیفت ------------------- */}
      {shiftSales.length > 0 && (
        <div className="hidden border-t border-slate-200 bg-white px-3 py-2 xl:block print:hidden">
          <div className="flex items-center gap-3 overflow-x-auto text-[11px]">
            <span className="shrink-0 font-medium text-slate-500">
              <RotateCcw className="mr-1 inline size-3" />
              فروش‌های امروز این شعبه:
            </span>
            {shiftSales.slice(0, 8).map((sale) => (
              <Link
                key={sale.id}
                href={`/sells/${sale.id}`}
                className="shrink-0 rounded-md border border-slate-200 px-2 py-1 tabular-nums text-slate-600 hover:bg-slate-50"
              >
                {sale.invoiceNo} · {formatMoney(sale.amount, false)}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Line({
  label,
  value,
  tone,
  muted,
}: {
  label: string;
  value: string;
  tone?: "rose" | "emerald";
  muted?: boolean;
}) {
  return (
    <div className="flex justify-between">
      <span className={muted ? "text-slate-400" : "text-slate-600"}>
        {label}
      </span>
      <span
        className={cn(
          "tabular-nums",
          tone === "rose"
            ? "text-rose-600"
            : tone === "emerald"
              ? "text-emerald-600"
              : muted
                ? "text-slate-400"
                : "text-slate-800",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function CategoryChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition",
        active
          ? "border-teal-600 bg-teal-50 text-teal-800"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
      )}
    >
      {label}
    </button>
  );
}

function ShortcutHint({ keys, label }: { keys: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
        {keys}
      </kbd>
      {label}
    </span>
  );
}

function PayInput({
  label,
  icon: Icon,
  value,
  onChange,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-600">
        <Icon className="size-3.5" />
        {label}
      </span>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(event) => onChange(Math.max(0, Number(event.target.value) || 0))}
        className="h-10 w-full rounded-lg border border-slate-200 px-3 text-left text-sm tabular-nums outline-none focus:border-teal-600"
      />
    </label>
  );
}
