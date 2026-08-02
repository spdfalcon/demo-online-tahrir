"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Banknote,
  CreditCard,
  Delete,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { ProductThumb } from "@/components/products/product-thumb";
import { customers } from "@/lib/data/customers";
import { getLocationName } from "@/lib/data/locations";
import { openRegisters } from "@/lib/data/pos";
import { products } from "@/lib/data/products";
import type { LocationId, Product } from "@/lib/types";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type CartLine = {
  productId: string;
  quantity: number;
};

const quickProducts = products
  .filter((product) => product.status === "active")
  .slice(0, 12);

export function PosScreen() {
  const defaultLocation =
    openRegisters[0]?.locationId ?? ("LOC-VN" as LocationId);
  const [locationId, setLocationId] = useState<LocationId>(defaultLocation);
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartLine[]>([
    { productId: "prd1", quantity: 2 },
    { productId: "prd2", quantity: 1 },
  ]);
  const [customerId, setCustomerId] = useState("walkin");
  const [discount, setDiscount] = useState(0);
  const [payMethod, setPayMethod] = useState<"cash" | "card" | "mixed">("cash");
  const [toast, setToast] = useState<string | null>(null);

  const storeLocations = openRegisters.map((register) => register.locationId);
  const activeRegister = openRegisters.find(
    (register) => register.locationId === locationId,
  );

  const catalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    const source = q
      ? products.filter(
          (product) =>
            product.status === "active" &&
            (product.name.toLowerCase().includes(q) ||
              product.sku.toLowerCase().includes(q) ||
              product.barcode.includes(q)),
        )
      : quickProducts;
    return source.slice(0, 16);
  }, [query]);

  const lines = useMemo(() => {
    return cart
      .map((line) => {
        const product = products.find((item) => item.id === line.productId);
        if (!product) return null;
        return { ...line, product };
      })
      .filter(Boolean) as Array<CartLine & { product: Product }>;
  }, [cart]);

  const subtotal = lines.reduce(
    (sum, line) => sum + line.quantity * line.product.sellPrice,
    0,
  );
  const total = Math.max(0, subtotal - discount);

  const addProduct = (productId: string) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.productId === productId);
      if (existing) {
        return prev.map((line) =>
          line.productId === productId
            ? { ...line, quantity: line.quantity + 1 }
            : line,
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.productId === productId
            ? { ...line, quantity: line.quantity + delta }
            : line,
        )
        .filter((line) => line.quantity > 0),
    );
  };

  const checkout = () => {
    if (lines.length === 0) return;
    setToast(
      `فروش ${formatMoney(total)} با ${payMethod === "cash" ? "نقد" : payMethod === "card" ? "کارت" : "ترکیبی"} ثبت شد`,
    );
    setCart([]);
    setDiscount(0);
    window.setTimeout(() => setToast(null), 2500);
  };

  return (
    <div className="flex h-dvh flex-col bg-slate-100 text-slate-900">
      <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <Link
          href="/pos"
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-700 hover:bg-slate-50"
        >
          <ArrowRight className="size-4" />
          لیست صندوق
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">
            صندوق فروش · آنلاین تحریر
          </p>
          <p className="text-xs text-slate-500">
            {activeRegister
              ? `${activeRegister.cashier} · باز از شیفت جاری`
              : "صندوق فعال یافت نشد"}
          </p>
        </div>
        <select
          value={locationId}
          onChange={(e) => setLocationId(e.target.value as LocationId)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        >
          {(storeLocations.length
            ? storeLocations
            : (["LOC-VN", "LOC-EK", "LOC-SH"] as LocationId[])
          ).map((id) => (
            <option key={id} value={id}>
              {getLocationName(id)}
            </option>
          ))}
        </select>
        <BadgeOpen />
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[1.4fr_1fr]">
        <section className="flex min-h-0 flex-col border-l border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-3">
            <label className="relative block">
              <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجو نام، SKU یا بارکد..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-10 pl-3 text-sm outline-none focus:border-teal-600 focus:bg-white"
                autoFocus
              />
            </label>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
              {catalog.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => addProduct(product.id)}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-right transition hover:border-teal-500 hover:bg-teal-50/50"
                >
                  <ProductThumb product={product} className="mb-2 size-10" />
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
              ))}
            </div>
            {catalog.length === 0 && (
              <p className="py-16 text-center text-sm text-slate-500">
                کالایی پیدا نشد.
              </p>
            )}
          </div>
        </section>

        <aside className="flex min-h-0 flex-col bg-slate-50">
          <div className="border-b border-slate-200 bg-white p-3">
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                مشتری
              </span>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="walkin">مشتری حضوری</option>
                {customers
                  .filter((customer) => customer.preferredChannel === "instore")
                  .slice(0, 8)
                  .map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
              </select>
            </label>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
              <ShoppingBag className="size-4 text-teal-700" />
              سبد فروش
              <span className="text-xs font-normal text-slate-500">
                ({formatNumber(lines.length)} قلم)
              </span>
            </div>

            <div className="space-y-2">
              {lines.map((line) => (
                <div
                  key={line.productId}
                  className="rounded-xl border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {line.product.name}
                      </p>
                      <p className="text-xs tabular-nums text-slate-500">
                        {formatMoney(line.product.sellPrice, false)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCart((prev) =>
                          prev.filter(
                            (item) => item.productId !== line.productId,
                          ),
                        )
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => updateQty(line.productId, -1)}
                        className="px-2 py-1 text-slate-600 hover:bg-slate-50"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-sm tabular-nums">
                        {formatNumber(line.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(line.productId, 1)}
                        className="px-2 py-1 text-slate-600 hover:bg-slate-50"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-slate-900">
                      {formatMoney(
                        line.quantity * line.product.sellPrice,
                        false,
                      )}
                    </span>
                  </div>
                </div>
              ))}
              {lines.length === 0 && (
                <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
                  کالا را از سمت راست انتخاب کنید
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-200 bg-white p-3">
            <label className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-600">تخفیف (تومان)</span>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                className="h-9 w-36 rounded-lg border border-slate-200 px-3 text-left text-sm tabular-nums"
              />
            </label>

            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>جمع</span>
                <span className="tabular-nums">{formatMoney(subtotal)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-slate-900">
                <span>قابل پرداخت</span>
                <span className="tabular-nums">{formatMoney(total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["cash", "نقد", Banknote],
                  ["card", "کارت", CreditCard],
                  ["mixed", "ترکیبی", ShoppingBag],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPayMethod(key)}
                  className={cn(
                    "inline-flex h-11 flex-col items-center justify-center rounded-xl border text-xs font-medium",
                    payMethod === key
                      ? "border-teal-600 bg-teal-50 text-teal-800"
                      : "border-slate-200 bg-slate-50 text-slate-600",
                  )}
                >
                  <Icon className="mb-0.5 size-4" />
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-2">
              <button
                type="button"
                onClick={checkout}
                disabled={lines.length === 0}
                className="inline-flex h-12 items-center justify-center rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                ثبت و پرداخت
              </button>
              <button
                type="button"
                onClick={() => {
                  setCart([]);
                  setDiscount(0);
                }}
                className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
                aria-label="خالی کردن سبد"
              >
                <Delete className="size-4" />
              </button>
            </div>
          </div>
        </aside>
      </div>

      {toast && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function BadgeOpen() {
  return (
    <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-100">
      صندوق باز
    </span>
  );
}
