"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  Lock,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Store,
  Sun,
  TriangleAlert,
  Truck,
} from "lucide-react";
import { locations } from "@/lib/data/locations";
import { channelLabels } from "@/lib/data/channels";
import { crmTickets } from "@/lib/data/crm";
import { DEMO_TODAY } from "@/lib/data/home";
import { personas, usePersona } from "@/lib/demo/persona";
import { useDemoStore } from "@/lib/demo/store";
import { useTheme } from "@/lib/demo/theme";
import { useToast } from "@/lib/demo/toast";
import { useWorkspace } from "@/lib/workspace/context";
import type { Channel, DatePreset, LocationId } from "@/lib/types";
import { formatJalali } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

function useOutsideClose(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [onClose]);
  return ref;
}

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const {
    locationId,
    channel,
    datePreset,
    setLocationId,
    setChannel,
    setDatePreset,
    locationLocked,
    channelLocked,
  } = useWorkspace();
  const { persona, setPersonaId } = usePersona();
  const { theme, toggleTheme } = useTheme();
  const { products, shipments, posSessions, resetDemo, hydrated } =
    useDemoStore();
  const toast = useToast();

  const [menu, setMenu] = useState<"none" | "bell" | "user">("none");
  const closeRef = useOutsideClose(() => setMenu("none"));

  const alerts = useMemo(() => {
    const scope = (id: LocationId) =>
      locationId === "all" || locationId === id;

    const lowStock = products
      .filter((product) => {
        const total = Object.entries(product.stock)
          .filter(([id]) => scope(id as LocationId))
          .reduce((sum, [, qty]) => sum + qty, 0);
        return product.status === "active" && total <= product.minStock;
      })
      .slice(0, 5)
      .map((product) => ({
        id: `stock-${product.id}`,
        icon: TriangleAlert,
        tone: "text-amber-600",
        title: `موجودی ${product.name} بحرانی است`,
        hint: `حداقل ${product.minStock} عدد`,
        href: `/products/${product.id}`,
      }));

    const stuck = shipments
      .filter(
        (shipment) =>
          shipment.status !== "delivered" && scope(shipment.fulfillmentLocationId),
      )
      .slice(0, 4)
      .map((shipment) => ({
        id: `shp-${shipment.id}`,
        icon: Truck,
        tone: "text-sky-600",
        title: `محموله ${shipment.orderNo} در انتظار`,
        hint: `${shipment.customer} · ${shipment.city}`,
        href: "/shipments",
      }));

    const tickets = crmTickets
      .filter((ticket) => ticket.status === "open")
      .slice(0, 3)
      .map((ticket) => ({
        id: `tkt-${ticket.id}`,
        icon: Bell,
        tone: "text-rose-600",
        title: ticket.subject,
        hint: "تیکت باز پشتیبانی",
        href: "/crm/tickets",
      }));

    const openRegisters = posSessions
      .filter((session) => session.status === "open" && scope(session.locationId))
      .slice(0, 3)
      .map((session) => ({
        id: `pos-${session.id}`,
        icon: Store,
        tone: "text-teal-600",
        title: `صندوق ${session.cashier} باز است`,
        hint: `${session.invoiceCount} فاکتور در شیفت`,
        href: "/pos",
      }));

    return [...lowStock, ...stuck, ...tickets, ...openRegisters];
  }, [products, shipments, posSessions, locationId]);

  return (
    <header className="z-30 shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 print:hidden">
      <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4 lg:px-6">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 lg:hidden"
          aria-label="باز کردن منو"
        >
          <Menu className="size-5" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Store className="size-4 shrink-0 text-teal-700" />
            <span className="truncate">داشبورد عملیاتی</span>
          </div>
          <p className="truncate text-xs text-slate-500">
            امروز: {formatJalali(DEMO_TODAY)} · {persona.name} ({persona.role})
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          <div className="relative min-w-0 flex-1 sm:flex-none">
            <select
              value={locationId}
              disabled={locationLocked}
              onChange={(e) =>
                setLocationId(e.target.value as LocationId | "all")
              }
              className={cn(
                "h-9 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 sm:min-w-40",
                locationLocked && "cursor-not-allowed opacity-70",
              )}
              title={
                locationLocked
                  ? `نقش ${persona.role} فقط همین محل را می‌بیند`
                  : undefined
              }
            >
              <option value="all">همه محل‌ها</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
            {locationLocked && (
              <Lock className="pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2 text-slate-400" />
            )}
          </div>

          <div className="relative min-w-0 flex-1 sm:flex-none">
            <select
              value={channel}
              disabled={channelLocked}
              onChange={(e) => setChannel(e.target.value as Channel | "all")}
              className={cn(
                "h-9 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 sm:min-w-32",
                channelLocked && "cursor-not-allowed opacity-70",
              )}
            >
              <option value="all">همه کانال‌ها</option>
              {(Object.keys(channelLabels) as Channel[]).map((key) => (
                <option key={key} value={key}>
                  {channelLabels[key]}
                </option>
              ))}
            </select>
            {channelLocked && (
              <Lock className="pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2 text-slate-400" />
            )}
          </div>

          <div className="inline-flex w-full rounded-lg border border-slate-200 p-0.5 sm:w-auto">
            {(
              [
                ["today", "امروز"],
                ["7d", "۷ روز"],
                ["month", "این ماه"],
              ] as [DatePreset, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setDatePreset(value)}
                className={
                  datePreset === value
                    ? "flex-1 rounded-md bg-teal-700 px-2.5 py-1.5 text-xs font-medium text-white sm:flex-none"
                    : "flex-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 sm:flex-none"
                }
              >
                {label}
              </button>
            ))}
          </div>

          <div ref={closeRef} className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new KeyboardEvent("keydown", { key: "k", ctrlKey: true }),
                )
              }
              className="hidden h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-500 hover:bg-slate-50 md:inline-flex"
              title="جستجوی سراسری"
            >
              <Search className="size-3.5" />
              <kbd className="text-[10px]">Ctrl K</kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              aria-label={theme === "dark" ? "تم روشن" : "تم تاریک"}
            >
              {theme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenu(menu === "bell" ? "none" : "bell")}
                className="relative inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                aria-label="اعلان‌ها"
              >
                <Bell className="size-4" />
                {hydrated && alerts.length > 0 && (
                  <span className="absolute -top-1 -left-1 inline-flex min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {alerts.length}
                  </span>
                )}
              </button>

              {menu === "bell" && (
                <div className="absolute top-11 left-0 z-50 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-2.5">
                    <p className="text-sm font-semibold text-slate-900">
                      کارهای امروز
                    </p>
                    <p className="text-[11px] text-slate-500">
                      بر اساس فیلتر محل جاری
                    </p>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {alerts.length === 0 ? (
                      <p className="px-4 py-8 text-center text-xs text-slate-500">
                        هیچ هشدار بازی نیست
                      </p>
                    ) : (
                      alerts.map((alert) => {
                        const Icon = alert.icon;
                        return (
                          <Link
                            key={alert.id}
                            href={alert.href}
                            onClick={() => setMenu("none")}
                            className="flex items-start gap-3 border-b border-slate-50 px-4 py-2.5 last:border-0 hover:bg-slate-50"
                          >
                            <Icon
                              className={cn("mt-0.5 size-4 shrink-0", alert.tone)}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-slate-800">
                                {alert.title}
                              </p>
                              <p className="truncate text-[11px] text-slate-500">
                                {alert.hint}
                              </p>
                            </div>
                          </Link>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenu(menu === "user" ? "none" : "user")}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white pr-2 pl-1.5 text-slate-600 hover:bg-slate-50"
              >
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-teal-700 text-[9px] font-bold text-white">
                  {persona.initials}
                </span>
                <ChevronDown className="size-3.5" />
              </button>

              {menu === "user" && (
                <div className="absolute top-11 left-0 z-50 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-2.5">
                    <p className="text-sm font-semibold text-slate-900">
                      تعویض نقش
                    </p>
                    <p className="text-[11px] text-slate-500">
                      منو و دامنهٔ داده با نقش عوض می‌شود
                    </p>
                  </div>
                  <div className="max-h-72 overflow-y-auto py-1">
                    {personas.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setPersonaId(item.id);
                          setMenu("none");
                          toast.info(
                            `نقش به «${item.role}» تغییر کرد`,
                            item.summary,
                          );
                        }}
                        className={cn(
                          "flex w-full items-start gap-3 px-4 py-2 text-right hover:bg-slate-50",
                          item.id === persona.id && "bg-teal-50",
                        )}
                      >
                        <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[9px] font-bold text-slate-600">
                          {item.initials}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-medium text-slate-800">
                            {item.role}
                          </span>
                          <span className="block truncate text-[11px] text-slate-500">
                            {item.summary}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetDemo();
                      setMenu("none");
                      toast.info(
                        "دادهٔ دمو بازنشانی شد",
                        "فاکتورها، موجودی و شیفت‌ها به حالت اولیه برگشتند",
                      );
                    }}
                    className="flex w-full items-center gap-2 border-t border-slate-100 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <RotateCcw className="size-3.5" />
                    بازنشانی دادهٔ دمو
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
