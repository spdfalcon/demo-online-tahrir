"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  Command,
  CornerDownLeft,
  FileText,
  Moon,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Sun,
  User,
} from "lucide-react";
import { navigation } from "@/lib/constants/nav";
import { usePersona } from "@/lib/demo/persona";
import { useDemoStore } from "@/lib/demo/store";
import { useTheme } from "@/lib/demo/theme";
import { useToast } from "@/lib/demo/toast";
import { getLocationName } from "@/lib/data/locations";
import { formatMoney } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type CommandItem = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
};

export function CommandPalette() {
  const router = useRouter();
  const { canSee } = usePersona();
  const { products, customers, sales, resetDemo } = useDemoStore();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => {
          if (!prev) {
            setQuery("");
            setCursor(0);
            window.setTimeout(() => inputRef.current?.focus(), 30);
          }
          return !prev;
        });
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const items = useMemo<CommandItem[]>(() => {
    const go = (href: string) => () => {
      router.push(href);
      setOpen(false);
    };
    const q = query.trim().toLowerCase();

    const actions: CommandItem[] = [
      {
        id: "act-pos",
        group: "اقدام سریع",
        label: "باز کردن صندوق فروش",
        hint: "فروش حضوری",
        icon: ShoppingCart,
        run: go("/pos/create"),
      },
      {
        id: "act-sale",
        group: "اقدام سریع",
        label: "ثبت فاکتور فروش جدید",
        icon: Plus,
        run: go("/sells/create"),
      },
      {
        id: "act-transfer",
        group: "اقدام سریع",
        label: "حواله انتقال بین شعب",
        icon: ArrowLeftRight,
        run: go("/stock-transfers/create"),
      },
      {
        id: "act-theme",
        group: "اقدام سریع",
        label: theme === "dark" ? "تم روشن" : "تم تاریک",
        icon: theme === "dark" ? Sun : Moon,
        run: () => {
          toggleTheme();
          setOpen(false);
        },
      },
      {
        id: "act-reset",
        group: "اقدام سریع",
        label: "بازنشانی دادهٔ دمو",
        hint: "همه تغییرات ثبت‌شده پاک می‌شود",
        icon: RotateCcw,
        run: () => {
          resetDemo();
          setOpen(false);
          toast.info("دادهٔ دمو بازنشانی شد", "همه‌چیز به حالت اولیه برگشت");
        },
      },
    ];

    const pages: CommandItem[] = navigation
      .filter((item) => canSee(item.label))
      .flatMap((item) =>
        item.children
          ? item.children.map((child) => ({
              id: `nav-${child.href}-${child.label}`,
              group: "صفحه",
              label: child.label,
              hint: item.label,
              icon: FileText,
              run: go(child.href),
            }))
          : [
              {
                id: `nav-${item.href}`,
                group: "صفحه",
                label: item.label,
                icon: FileText,
                run: go(item.href ?? "/"),
              },
            ],
      );

    if (!q) {
      return [...actions, ...pages.slice(0, 8)];
    }

    const matchedProducts: CommandItem[] = products
      .filter(
        (product) =>
          product.name.toLowerCase().includes(q) ||
          product.sku.toLowerCase().includes(q) ||
          product.barcode.includes(q),
      )
      .slice(0, 6)
      .map((product) => ({
        id: `prd-${product.id}`,
        group: "کالا",
        label: product.name,
        hint: `${product.sku} · ${formatMoney(product.sellPrice)}`,
        icon: Package,
        run: go(`/products/${product.id}`),
      }));

    const matchedCustomers: CommandItem[] = customers
      .filter(
        (customer) =>
          customer.name.toLowerCase().includes(q) ||
          customer.mobile.includes(q) ||
          (customer.businessName ?? "").toLowerCase().includes(q),
      )
      .slice(0, 5)
      .map((customer) => ({
        id: `cst-${customer.id}`,
        group: "مشتری",
        label: customer.businessName || customer.name,
        hint: `${customer.mobile} · ${customer.city}`,
        icon: User,
        run: go(`/contacts/${customer.id}`),
      }));

    const matchedSales: CommandItem[] = sales
      .filter(
        (sale) =>
          sale.invoiceNo.toLowerCase().includes(q) ||
          sale.customer.toLowerCase().includes(q),
      )
      .slice(0, 5)
      .map((sale) => ({
        id: `sal-${sale.id}`,
        group: "فاکتور",
        label: `${sale.invoiceNo} · ${sale.customer}`,
        hint: `${formatMoney(sale.amount)} · ${getLocationName(sale.locationId)}`,
        icon: FileText,
        run: go(`/sells/${sale.id}`),
      }));

    const matchedPages = pages.filter((page) =>
      page.label.toLowerCase().includes(q),
    );
    const matchedActions = actions.filter((action) =>
      action.label.toLowerCase().includes(q),
    );

    return [
      ...matchedActions,
      ...matchedProducts,
      ...matchedCustomers,
      ...matchedSales,
      ...matchedPages.slice(0, 10),
    ];
  }, [
    query,
    products,
    customers,
    sales,
    router,
    canSee,
    theme,
    toggleTheme,
    resetDemo,
    toast,
  ]);

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${cursor}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 z-40 hidden size-11 items-center justify-center rounded-full bg-teal-700 text-white shadow-lg shadow-teal-900/25 transition hover:bg-teal-800 lg:inline-flex print:hidden"
        aria-label="جستجوی سراسری (Ctrl+K)"
        title="جستجوی سراسری — Ctrl+K"
      >
        <Search className="size-5" />
      </button>
    );
  }

  let lastGroup = "";

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-slate-950/50 p-4 pt-[12vh] backdrop-blur-sm print:hidden"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4">
          <Search className="size-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setCursor(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setCursor((prev) => Math.min(prev + 1, items.length - 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setCursor((prev) => Math.max(prev - 1, 0));
              } else if (event.key === "Enter") {
                event.preventDefault();
                items[cursor]?.run();
              }
            }}
            placeholder="کالا، مشتری، فاکتور یا صفحه…"
            className="h-12 w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
          <kbd className="hidden shrink-0 rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-500 sm:block">
            ESC
          </kbd>
        </div>

        <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-slate-500">
              نتیجه‌ای پیدا نشد
            </p>
          ) : (
            items.map((item, index) => {
              const showGroup = item.group !== lastGroup;
              lastGroup = item.group;
              const Icon = item.icon;
              return (
                <div key={item.id}>
                  {showGroup && (
                    <p className="px-3 pt-3 pb-1 text-[11px] font-semibold text-slate-400">
                      {item.group}
                    </p>
                  )}
                  <button
                    type="button"
                    data-index={index}
                    onMouseEnter={() => setCursor(index)}
                    onClick={item.run}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-right text-sm transition",
                      index === cursor
                        ? "bg-teal-50 text-teal-900"
                        : "text-slate-700 hover:bg-slate-50",
                    )}
                  >
                    <Icon className="size-4 shrink-0 text-slate-400" />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.hint && (
                      <span className="hidden shrink-0 text-xs text-slate-400 sm:block">
                        {item.hint}
                      </span>
                    )}
                    {index === cursor && (
                      <CornerDownLeft className="size-3.5 shrink-0 text-teal-600" />
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Command className="size-3" />
            Ctrl + K
          </span>
          <span>↑↓ حرکت · Enter انتخاب</span>
        </div>
      </div>
    </div>
  );
}
