"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  FileDown,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Store,
  TicketPercent,
  Truck,
} from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Badge } from "@/components/ui/badge";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { Panel } from "@/components/ui/panel";
import { channelLabels } from "@/lib/data/channels";
import { getLocationName, locations } from "@/lib/data/locations";
import { getSessionTotalSales, posSessions } from "@/lib/data/pos";
import {
  carrierLabels,
  discountStatusLabels,
  discounts,
  paymentStatusLabels,
  saleDrafts,
  saleQuotations,
  saleReturnStatusLabels,
  saleReturns,
  shipmentStatusLabels,
  shipments,
} from "@/lib/data/sale-extras";
import {
  deliverySlices,
  shippingHolidays,
  type DeliverySlice,
  type ShippingHoliday,
} from "@/lib/data/analytics/sales-ops";
import { sales } from "@/lib/data/sales";
import type { Channel, LocationId, Sale } from "@/lib/types";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";
import { useWorkspace } from "@/lib/workspace/context";
import { cn } from "@/lib/utils/cn";
import { EmptyState } from "@/components/ui/empty-state";

type TabId =
  | "invoices"
  | "pos"
  | "docs"
  | "returns"
  | "shipments"
  | "discounts"
  | "slices"
  | "holidays";

const TABS: Array<{ id: TabId; label: string; icon?: typeof ShoppingBag }> = [
  { id: "invoices", label: "فاکتورها", icon: ShoppingBag },
  { id: "pos", label: "صندوق POS", icon: Store },
  { id: "docs", label: "پیش‌نویس / مظنه", icon: Package },
  { id: "returns", label: "مرجوعی", icon: RotateCcw },
  { id: "shipments", label: "محموله‌ها", icon: Truck },
  { id: "discounts", label: "تخفیفات", icon: TicketPercent },
  { id: "slices", label: "بازه تحویل", icon: Clock },
  { id: "holidays", label: "تعطیلات", icon: CalendarDays },
];

function Toolbar({
  query,
  onQuery,
  placeholder = "جستجو…",
  children,
}: {
  query: string;
  onQuery: (v: string) => void;
  placeholder?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <div className="relative min-w-[200px] flex-1">
        <Search className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
          className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-8 pl-3 text-sm"
        />
      </div>
      {children}
    </div>
  );
}

export function SalesOpsPage() {
  const workspace = useWorkspace();
  const [tab, setTab] = useState<TabId>("invoices");
  const [query, setQuery] = useState("");
  const [channel, setChannel] = useState<Channel | "all">(workspace.channel);
  const [locationId, setLocationId] = useState<LocationId | "all">(
    workspace.locationId,
  );
  const [paymentFilter, setPaymentFilter] = useState<"all" | Sale["paymentStatus"]>(
    "all",
  );
  const [toast, setToast] = useState<string | null>(null);
  const [detail, setDetail] = useState<Sale | null>(null);
  const [slices, setSlices] = useState(deliverySlices);
  const [holidays, setHolidays] = useState(shippingHolidays);
  const [sliceModal, setSliceModal] = useState(false);
  const [holidayModal, setHolidayModal] = useState(false);
  const [sliceDraft, setSliceDraft] = useState({
    label: "",
    capacity: "20",
    deadlineHours: "12",
    minDays: "1",
  });
  const [holidayDraft, setHolidayDraft] = useState({
    title: "",
    date: "2026-08-20",
    note: "",
  });
  const [docKind, setDocKind] = useState<"all" | "draft" | "quotation">("all");

  useEffect(() => {
    setChannel(workspace.channel);
    setLocationId(workspace.locationId);
  }, [workspace.channel, workspace.locationId]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const onTabChange = (id: TabId) => {
    setTab(id);
    setQuery("");
  };

  const syncChannel = (value: Channel | "all") => {
    setChannel(value);
    workspace.setChannel(value);
  };

  const syncLocation = (value: LocationId | "all") => {
    setLocationId(value);
    workspace.setLocationId(value);
  };

  const filteredSales = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sales.filter((sale) => {
      if (channel !== "all" && sale.channel !== channel) return false;
      if (locationId !== "all" && sale.locationId !== locationId) return false;
      if (paymentFilter !== "all" && sale.paymentStatus !== paymentFilter)
        return false;
      if (!q) return true;
      return (
        sale.invoiceNo.toLowerCase().includes(q) ||
        sale.customer.toLowerCase().includes(q)
      );
    });
  }, [query, channel, locationId, paymentFilter]);

  const filteredPos = useMemo(() => {
    const q = query.trim();
    return posSessions.filter((s) => {
      if (locationId !== "all" && s.locationId !== locationId) return false;
      if (!q) return true;
      return (
        s.cashier.includes(q) ||
        getLocationName(s.locationId).includes(q)
      );
    });
  }, [query, locationId]);

  const docs = useMemo(() => {
    const rows = [
      ...saleDrafts.map((d) => ({ ...d, kindLabel: "پیش‌نویس" as const })),
      ...saleQuotations.map((d) => ({ ...d, kindLabel: "مظنه" as const })),
    ];
    return rows.filter((row) => {
      if (docKind === "draft" && row.kind !== "draft") return false;
      if (docKind === "quotation" && row.kind !== "quotation") return false;
      if (channel !== "all" && row.channel !== channel) return false;
      if (locationId !== "all" && row.locationId !== locationId) return false;
      const q = query.trim();
      if (!q) return true;
      return row.invoiceNo.includes(q) || row.customer.includes(q);
    });
  }, [query, channel, locationId, docKind]);

  const filteredReturns = useMemo(() => {
    const q = query.trim();
    return saleReturns.filter((r) => {
      if (channel !== "all" && r.channel !== channel) return false;
      if (locationId !== "all" && r.locationId !== locationId) return false;
      if (!q) return true;
      return (
        r.refNo.includes(q) ||
        r.saleInvoiceNo.includes(q) ||
        r.customer.includes(q) ||
        r.reason.includes(q)
      );
    });
  }, [query, channel, locationId]);

  const filteredShipments = useMemo(() => {
    const q = query.trim();
    return shipments.filter((s) => {
      if (locationId !== "all" && s.fulfillmentLocationId !== locationId)
        return false;
      if (!q) return true;
      return (
        s.orderNo.includes(q) ||
        s.saleInvoiceNo.includes(q) ||
        s.customer.includes(q) ||
        s.city.includes(q)
      );
    });
  }, [query, locationId]);

  const filteredDiscounts = useMemo(() => {
    const q = query.trim();
    return discounts.filter((d) => {
      if (channel !== "all" && d.channel !== "all" && d.channel !== channel)
        return false;
      if (
        locationId !== "all" &&
        d.locationId !== "all" &&
        d.locationId !== locationId
      )
        return false;
      if (!q) return true;
      return d.code.includes(q) || d.name.includes(q);
    });
  }, [query, channel, locationId]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · فروش"
        description="فاکتور، صندوق، پیش‌نویس، مرجوعی، محموله، تخفیف و تنظیم بازه تحویل"
        actions={
          <>
            <HeaderButton href="/analytics/reports/sales" variant="secondary">
              گزارش فروش
            </HeaderButton>
            <HeaderButton href="/analytics/reports/orders" variant="secondary">
              گزارش سفارشات
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() =>
                showToast(
                  `خروجی اکسل «${TABS.find((t) => t.id === tab)?.label}» شروع شد`,
                )
              }
            >
              <FileDown className="ml-1.5 size-4" />
              خروجی اکسل
            </HeaderButton>
            {tab === "invoices" && (
              <HeaderButton href="/sells/create">
                <Plus className="ml-1.5 size-4" />
                افزودن فروش
              </HeaderButton>
            )}
            {tab === "pos" && (
              <HeaderButton href="/pos/create">
                <Store className="ml-1.5 size-4" />
                باز کردن صندوق
              </HeaderButton>
            )}
            {tab === "docs" && (
              <>
                <HeaderButton href="/sells/drafts" variant="secondary">
                  پیش‌نویس‌ها
                </HeaderButton>
                <HeaderButton href="/sells/quotations" variant="secondary">
                  مظنه‌ها
                </HeaderButton>
              </>
            )}
            {tab === "slices" && (
              <HeaderButton
                onClick={() => {
                  setSliceDraft({
                    label: "",
                    capacity: "20",
                    deadlineHours: "12",
                    minDays: "1",
                  });
                  setSliceModal(true);
                }}
              >
                <Plus className="ml-1.5 size-4" />
                بازه جدید
              </HeaderButton>
            )}
            {tab === "holidays" && (
              <HeaderButton
                onClick={() => {
                  setHolidayDraft({ title: "", date: "2026-08-20", note: "" });
                  setHolidayModal(true);
                }}
              >
                <Plus className="ml-1.5 size-4" />
                تعطیلی جدید
              </HeaderButton>
            )}
          </>
        }
      />

      <OpsTabs tabs={TABS} value={tab} onChange={onTabChange} />

      {/* Shared channel/location filters for list tabs */}
      {(tab === "invoices" ||
        tab === "docs" ||
        tab === "returns" ||
        tab === "discounts" ||
        tab === "pos" ||
        tab === "shipments") && (
        <Panel title="فیلتر عملیات" bodyClassName="flex flex-wrap gap-2">
          <select
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            value={channel}
            onChange={(e) => syncChannel(e.target.value as Channel | "all")}
          >
            <option value="all">همه کانال‌ها</option>
            {(Object.keys(channelLabels) as Channel[]).map((c) => (
              <option key={c} value={c}>
                {channelLabels[c]}
              </option>
            ))}
          </select>
          <select
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            value={locationId}
            onChange={(e) =>
              syncLocation(e.target.value as LocationId | "all")
            }
          >
            <option value="all">همه شعب</option>
            {locations
              .filter((l) => l.id !== "LOC-WH" || tab === "shipments")
              .map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
          </select>
          {tab === "invoices" && (
            <select
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              value={paymentFilter}
              onChange={(e) =>
                setPaymentFilter(
                  e.target.value as typeof paymentFilter,
                )
              }
            >
              <option value="all">همه وضعیت پرداخت</option>
              <option value="paid">پرداخت‌شده</option>
              <option value="partial">جزئی</option>
              <option value="credit">نسیه</option>
              <option value="pending">در انتظار</option>
            </select>
          )}
          {tab === "docs" && (
            <select
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              value={docKind}
              onChange={(e) =>
                setDocKind(e.target.value as typeof docKind)
              }
            >
              <option value="all">پیش‌نویس و مظنه</option>
              <option value="draft">فقط پیش‌نویس</option>
              <option value="quotation">فقط مظنه</option>
            </select>
          )}
        </Panel>
      )}

      {tab === "invoices" && (
        <Panel
          title="فاکتورها / سفارشات"
          description={`${formatNumber(filteredSales.length)} فاکتور`}
          action={
            <Link href="/sells" className="text-xs text-teal-700 hover:underline">
              صفحه کامل فروش‌ها
            </Link>
          }
        >
          <Toolbar
            query={query}
            onQuery={setQuery}
            placeholder="شماره فاکتور یا مشتری…"
          />
          {filteredSales.length === 0 ? (
            <EmptyState
              title="فاکتوری یافت نشد"
              description="فیلتر کانال/شعبه هدر یا این صفحه را تغییر دهید."
              action={
                <Link
                  href="/analytics/reports/sales"
                  className="text-xs font-medium text-teal-700 hover:underline"
                >
                  مشاهده گزارش فروش
                </Link>
              }
            />
          ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">فاکتور</th>
                  <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  <th className="px-3 py-2 text-right font-medium">مشتری</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                  <th className="px-3 py-2 text-right font-medium">شعبه</th>
                  <th className="px-3 py-2 text-right font-medium">مبلغ</th>
                  <th className="px-3 py-2 text-right font-medium">پرداخت</th>
                  <th className="px-3 py-2 text-right font-medium">ارسال</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.map((sale) => (
                  <tr
                    key={sale.id}
                    className="border-t border-slate-50 hover:bg-slate-50/80"
                  >
                    <td className="px-3 py-2 font-mono text-xs font-medium">
                      {sale.invoiceNo}
                    </td>
                    <td className="px-3 py-2 text-xs tabular-nums">
                      {formatJalaliShort(sale.date)}
                    </td>
                    <td className="px-3 py-2">{sale.customer}</td>
                    <td className="px-3 py-2">
                      <ChannelBadge channel={sale.channel} />
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {getLocationName(sale.locationId)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatMoney(sale.amount, false)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge
                        variant={
                          sale.paymentStatus === "paid"
                            ? "success"
                            : sale.paymentStatus === "credit"
                              ? "warning"
                              : "muted"
                        }
                      >
                        {paymentStatusLabels[sale.paymentStatus]}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-600">
                      {sale.shipmentStatus
                        ? shipmentStatusLabels[sale.shipmentStatus]
                        : sale.channel === "instore"
                          ? "تحویل فوری"
                          : "—"}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        className="text-xs text-teal-700 hover:underline"
                        onClick={() => setDetail(sale)}
                      >
                        جزئیات
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </Panel>
      )}

      {tab === "pos" && (
        <Panel
          title="نشست‌های صندوق"
          description={`${formatNumber(filteredPos.length)} نشست`}
          action={
            <div className="flex gap-3">
              <Link href="/pos" className="text-xs text-teal-700 hover:underline">
                لیست صندوق
              </Link>
              <Link
                href="/pos/create"
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                باز کردن POS →
              </Link>
            </div>
          }
        >
          <Toolbar query={query} onQuery={setQuery} placeholder="صندوقدار یا شعبه…" />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">شعبه</th>
                  <th className="px-3 py-2 text-right font-medium">صندوقدار</th>
                  <th className="px-3 py-2 text-right font-medium">باز شدن</th>
                  <th className="px-3 py-2 text-right font-medium">فاکتور</th>
                  <th className="px-3 py-2 text-right font-medium">فروش شیفت</th>
                  <th className="px-3 py-2 text-right font-medium">نقد در کشو</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {filteredPos.map((s) => (
                  <tr key={s.id} className="border-t border-slate-50">
                    <td className="px-3 py-2">{getLocationName(s.locationId)}</td>
                    <td className="px-3 py-2">{s.cashier}</td>
                    <td className="px-3 py-2 text-xs tabular-nums">
                      {formatJalaliShort(s.openedAt)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatNumber(s.invoiceCount)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatMoney(getSessionTotalSales(s), false)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatMoney(s.cashInDrawer, false)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge variant={s.status === "open" ? "success" : "muted"}>
                        {s.status === "open" ? "باز" : "بسته"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "docs" && (
        <Panel title="پیش‌نویس و مظنه" description={`${formatNumber(docs.length)} سند`}>
          <Toolbar query={query} onQuery={setQuery} placeholder="شماره یا مشتری…" />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">شماره</th>
                  <th className="px-3 py-2 text-right font-medium">نوع</th>
                  <th className="px-3 py-2 text-right font-medium">مشتری</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                  <th className="px-3 py-2 text-right font-medium">مبلغ</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((doc) => (
                  <tr key={doc.id} className="border-t border-slate-50">
                    <td className="px-3 py-2 font-mono text-xs">{doc.invoiceNo}</td>
                    <td className="px-3 py-2">
                      <Badge variant={doc.kind === "draft" ? "muted" : "info"}>
                        {doc.kindLabel}
                      </Badge>
                    </td>
                    <td className="px-3 py-2">{doc.customer}</td>
                    <td className="px-3 py-2">
                      <ChannelBadge channel={doc.channel} />
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatMoney(doc.amount, false)}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        className="text-xs text-teal-700 hover:underline"
                        onClick={() =>
                          showToast(
                            `${doc.kindLabel} ${doc.invoiceNo} به فروش تبدیل شد (دمو)`,
                          )
                        }
                      >
                        تبدیل به فروش
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "returns" && (
        <Panel
          title="مرجوعی فروش"
          description={`${formatNumber(filteredReturns.length)} مرجوعی`}
          action={
            <Link href="/sell-return" className="text-xs text-teal-700 hover:underline">
              صفحه مرجوعی
            </Link>
          }
        >
          <Toolbar query={query} onQuery={setQuery} />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">مرجع</th>
                  <th className="px-3 py-2 text-right font-medium">فاکتور</th>
                  <th className="px-3 py-2 text-right font-medium">مشتری</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                  <th className="px-3 py-2 text-right font-medium">دلیل</th>
                  <th className="px-3 py-2 text-right font-medium">مبلغ</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {filteredReturns.map((r) => (
                  <tr key={r.id} className="border-t border-slate-50">
                    <td className="px-3 py-2 font-mono text-xs">{r.refNo}</td>
                    <td className="px-3 py-2 font-mono text-xs">{r.saleInvoiceNo}</td>
                    <td className="px-3 py-2">{r.customer}</td>
                    <td className="px-3 py-2">
                      <ChannelBadge channel={r.channel} />
                    </td>
                    <td className="max-w-[160px] truncate px-3 py-2 text-slate-600">
                      {r.reason}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatMoney(r.amount, false)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge
                        variant={
                          r.status === "completed"
                            ? "success"
                            : r.status === "pending"
                              ? "warning"
                              : "danger"
                        }
                      >
                        {saleReturnStatusLabels[r.status]}
                      </Badge>
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        className="text-xs text-teal-700 hover:underline"
                        onClick={() =>
                          showToast("برگشت موجودی به شعبه ثبت شد (دمو)")
                        }
                      >
                        برگشت موجودی
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "shipments" && (
        <Panel
          title="محموله‌ها"
          description={`${formatNumber(filteredShipments.length)} محموله`}
          action={
            <Link href="/shipments" className="text-xs text-teal-700 hover:underline">
              صفحه محموله‌ها
            </Link>
          }
        >
          <Toolbar query={query} onQuery={setQuery} />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">سفارش</th>
                  <th className="px-3 py-2 text-right font-medium">فاکتور</th>
                  <th className="px-3 py-2 text-right font-medium">مشتری</th>
                  <th className="px-3 py-2 text-right font-medium">انبار</th>
                  <th className="px-3 py-2 text-right font-medium">حامل</th>
                  <th className="px-3 py-2 text-right font-medium">شهر</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">رهگیری</th>
                </tr>
              </thead>
              <tbody>
                {filteredShipments.map((s) => (
                  <tr key={s.id} className="border-t border-slate-50">
                    <td className="px-3 py-2 font-mono text-xs">{s.orderNo}</td>
                    <td className="px-3 py-2 font-mono text-xs">{s.saleInvoiceNo}</td>
                    <td className="px-3 py-2">{s.customer}</td>
                    <td className="px-3 py-2 text-slate-600">
                      {getLocationName(s.fulfillmentLocationId)}
                    </td>
                    <td className="px-3 py-2">{carrierLabels[s.carrier]}</td>
                    <td className="px-3 py-2">{s.city}</td>
                    <td className="px-3 py-2">
                      <Badge variant="info">{shipmentStatusLabels[s.status]}</Badge>
                    </td>
                    <td className="px-3 py-2 font-mono text-[10px]">
                      {s.trackingCode ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "discounts" && (
        <Panel
          title="تخفیفات"
          description={`${formatNumber(filteredDiscounts.length)} کد`}
          action={
            <Link href="/discount" className="text-xs text-teal-700 hover:underline">
              صفحه تخفیفات
            </Link>
          }
        >
          <Toolbar query={query} onQuery={setQuery} placeholder="کد یا عنوان…" />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">کد</th>
                  <th className="px-3 py-2 text-right font-medium">عنوان</th>
                  <th className="px-3 py-2 text-right font-medium">مقدار</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                  <th className="px-3 py-2 text-right font-medium">محل</th>
                  <th className="px-3 py-2 text-right font-medium">استفاده</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {filteredDiscounts.map((d) => (
                  <tr key={d.id} className="border-t border-slate-50">
                    <td className="px-3 py-2 font-mono text-xs font-medium">
                      {d.code}
                    </td>
                    <td className="px-3 py-2">{d.name}</td>
                    <td className="px-3 py-2 tabular-nums">
                      {d.type === "percent"
                        ? `${formatNumber(d.value)}٪`
                        : formatMoney(d.value, false)}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {d.channel === "all" ? "همه" : channelLabels[d.channel]}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {d.locationId === "all"
                        ? "همه"
                        : getLocationName(d.locationId)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatNumber(d.usedCount)} / {formatNumber(d.usageLimit)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge
                        variant={
                          d.status === "active"
                            ? "success"
                            : d.status === "scheduled"
                              ? "info"
                              : "muted"
                        }
                      >
                        {discountStatusLabels[d.status]}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "slices" && (
        <Panel title="بازه تحویل" description="ظرفیت، مهلت ثبت و حداقل روز ارسال">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">بازه</th>
                  <th className="px-3 py-2 text-right font-medium">ساعت</th>
                  <th className="px-3 py-2 text-right font-medium">ظرفیت</th>
                  <th className="px-3 py-2 text-right font-medium">مهلت (ساعت)</th>
                  <th className="px-3 py-2 text-right font-medium">حداقل روز</th>
                  <th className="px-3 py-2 text-right font-medium">روز تعطیل</th>
                  <th className="px-3 py-2 text-right font-medium">فعال</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {slices.map((slice) => (
                  <tr key={slice.id} className="border-t border-slate-50">
                    <td className="px-3 py-2 font-medium">{slice.label}</td>
                    <td className="px-3 py-2 tabular-nums text-slate-600">
                      {formatNumber(slice.startHour)}–{formatNumber(slice.endHour)}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        className="h-8 w-16 rounded-md border border-slate-200 px-2 text-xs tabular-nums"
                        value={slice.capacity}
                        onChange={(e) => {
                          const capacity = Number(e.target.value) || 0;
                          setSlices((prev) =>
                            prev.map((s) =>
                              s.id === slice.id ? { ...s, capacity } : s,
                            ),
                          );
                        }}
                      />
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatNumber(slice.deadlineHours)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatNumber(slice.minDays)}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {slice.closeDay === "friday" ? "جمعه" : "—"}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        className={cn(
                          "h-7 rounded-md px-2 text-xs",
                          slice.active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500",
                        )}
                        onClick={() => {
                          setSlices((prev) =>
                            prev.map((s) =>
                              s.id === slice.id
                                ? { ...s, active: !s.active }
                                : s,
                            ),
                          );
                          showToast("وضعیت بازه به‌روز شد (دمو)");
                        }}
                      >
                        {slice.active ? "فعال" : "غیرفعال"}
                      </button>
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        className="text-xs text-rose-600 hover:underline"
                        onClick={() => {
                          setSlices((prev) =>
                            prev.filter((s) => s.id !== slice.id),
                          );
                          showToast("بازه حذف شد (دمو)");
                        }}
                      >
                        حذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "holidays" && (
        <Panel title="تعطیلات ارسال" description="روزهای بدون ارسال آنلاین">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">عنوان</th>
                  <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  <th className="px-3 py-2 text-right font-medium">تکرار</th>
                  <th className="px-3 py-2 text-right font-medium">یادداشت</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {holidays.map((h) => (
                  <tr key={h.id} className="border-t border-slate-50">
                    <td className="px-3 py-2 font-medium">{h.title}</td>
                    <td className="px-3 py-2 text-xs tabular-nums">
                      {formatJalaliShort(h.date)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge variant={h.recurring ? "info" : "muted"}>
                        {h.recurring ? "تکراری" : "یک‌بار"}
                      </Badge>
                    </td>
                    <td className="max-w-[220px] truncate px-3 py-2 text-slate-600">
                      {h.note ?? "—"}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        className="text-xs text-rose-600 hover:underline"
                        onClick={() => {
                          setHolidays((prev) =>
                            prev.filter((x) => x.id !== h.id),
                          );
                          showToast("تعطیلی حذف شد (دمو)");
                        }}
                      >
                        حذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {/* Sale detail modal */}
      <Modal
        open={detail !== null}
        onClose={() => setDetail(null)}
        title={detail ? `جزئیات ${detail.invoiceNo}` : "جزئیات"}
      >
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <Info label="مشتری" value={detail.customer} />
              <Info
                label="تاریخ"
                value={formatJalaliShort(detail.date)}
              />
              <Info
                label="کانال"
                value={channelLabels[detail.channel]}
              />
              <Info
                label="شعبه / فروشگاه"
                value={getLocationName(detail.locationId)}
              />
              <Info
                label="مبلغ"
                value={formatMoney(detail.amount)}
              />
              <Info
                label="بهای تمام‌شده"
                value={formatMoney(detail.cost)}
              />
              <Info
                label="سود تقریبی"
                value={formatMoney(detail.amount - detail.cost)}
              />
              <Info
                label="پرداخت"
                value={paymentStatusLabels[detail.paymentStatus]}
              />
              <Info
                label="ارسال"
                value={
                  detail.shipmentStatus
                    ? shipmentStatusLabels[detail.shipmentStatus]
                    : detail.channel === "instore"
                      ? "تحویل فوری حضوری"
                      : "—"
                }
              />
              <Info
                label="تعداد اقلام"
                value={formatNumber(detail.itemCount ?? 3)}
              />
            </div>
            {detail.note && (
              <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                {detail.note}
              </div>
            )}
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="mb-2 text-xs font-semibold text-slate-700">
                اقلام نمونه (دمو)
              </p>
              <ul className="space-y-1 text-xs text-slate-600">
                <li className="flex justify-between gap-2">
                  <span>خودکار آبی پارسیکار ۰.۷</span>
                  <span className="tabular-nums">×۲</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span>دفتر ۱۰۰ برگ سیمی</span>
                  <span className="tabular-nums">×۱</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span>سایر اقلام تحریر</span>
                  <span className="tabular-nums">
                    ×{formatNumber(Math.max(1, (detail.itemCount ?? 3) - 3))}
                  </span>
                </li>
              </ul>
            </div>
            <div className="flex justify-end gap-2">
              <HeaderButton
                variant="secondary"
                href="/sells"
                onClick={() => setDetail(null)}
              >
                لیست فروش‌ها
              </HeaderButton>
              <button
                type="button"
                className="h-9 rounded-lg bg-teal-700 px-3 text-sm text-white"
                onClick={() => {
                  setDetail(null);
                  showToast("فاکتور ذخیره شد (دمو)");
                }}
              >
                بستن
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={sliceModal}
        onClose={() => setSliceModal(false)}
        title="افزودن بازه تحویل"
      >
        <div className="space-y-3">
          <Field
            label="عنوان بازه"
            value={sliceDraft.label}
            onChange={(v) => setSliceDraft((d) => ({ ...d, label: v }))}
            placeholder="مثلاً ۱۰–۱۳"
          />
          <div className="grid grid-cols-3 gap-2">
            <Field
              label="ظرفیت"
              value={sliceDraft.capacity}
              onChange={(v) => setSliceDraft((d) => ({ ...d, capacity: v }))}
            />
            <Field
              label="مهلت (ساعت)"
              value={sliceDraft.deadlineHours}
              onChange={(v) =>
                setSliceDraft((d) => ({ ...d, deadlineHours: v }))
              }
            />
            <Field
              label="حداقل روز"
              value={sliceDraft.minDays}
              onChange={(v) => setSliceDraft((d) => ({ ...d, minDays: v }))}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="h-9 rounded-lg border border-slate-200 px-3 text-sm"
              onClick={() => setSliceModal(false)}
            >
              انصراف
            </button>
            <button
              type="button"
              className="h-9 rounded-lg bg-teal-700 px-3 text-sm text-white"
              onClick={() => {
                const next: DeliverySlice = {
                  id: `slice-${Date.now()}`,
                  label: sliceDraft.label || "بازه جدید",
                  startHour: 10,
                  endHour: 13,
                  capacity: Number(sliceDraft.capacity) || 20,
                  deadlineHours: Number(sliceDraft.deadlineHours) || 12,
                  minDays: Number(sliceDraft.minDays) || 0,
                  closeDay: "friday",
                  active: true,
                };
                setSlices((prev) => [...prev, next]);
                setSliceModal(false);
                showToast("بازه تحویل اضافه شد (دمو)");
              }}
            >
              ذخیره
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={holidayModal}
        onClose={() => setHolidayModal(false)}
        title="افزودن تعطیلی ارسال"
      >
        <div className="space-y-3">
          <Field
            label="عنوان"
            value={holidayDraft.title}
            onChange={(v) => setHolidayDraft((d) => ({ ...d, title: v }))}
          />
          <Field
            label="تاریخ (YYYY-MM-DD)"
            value={holidayDraft.date}
            onChange={(v) => setHolidayDraft((d) => ({ ...d, date: v }))}
          />
          <Field
            label="یادداشت"
            value={holidayDraft.note}
            onChange={(v) => setHolidayDraft((d) => ({ ...d, note: v }))}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="h-9 rounded-lg border border-slate-200 px-3 text-sm"
              onClick={() => setHolidayModal(false)}
            >
              انصراف
            </button>
            <button
              type="button"
              className="h-9 rounded-lg bg-teal-700 px-3 text-sm text-white"
              onClick={() => {
                const next: ShippingHoliday = {
                  id: `hol-${Date.now()}`,
                  title: holidayDraft.title || "تعطیلی",
                  date: holidayDraft.date,
                  recurring: false,
                  note: holidayDraft.note || undefined,
                };
                setHolidays((prev) => [...prev, next]);
                setHolidayModal(false);
                showToast("تعطیلی ثبت شد (دمو)");
              }}
            >
              ذخیره
            </button>
          </div>
        </div>
      </Modal>

      {toast && (
        <div className="fixed bottom-6 left-6 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] text-slate-500">{label}</p>
      <p className="mt-0.5 font-medium text-slate-800">{value}</p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-slate-600">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
      />
    </label>
  );
}
