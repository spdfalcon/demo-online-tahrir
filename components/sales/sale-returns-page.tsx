"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  PackageCheck,
  Plus,
  RotateCcw,
  Search,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import { getSaleLines } from "@/lib/data/sale-lines";
import { saleReturnStatusLabels } from "@/lib/data/sale-extras";
import { useDemoStore } from "@/lib/demo/store";
import { useToast } from "@/lib/demo/toast";
import type { Sale, SaleReturn } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import { downloadCsv } from "@/lib/utils/export";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant = {
  completed: "success",
  pending: "warning",
  rejected: "danger",
} as const;

const reasons = [
  "کالا با تصویر سایت فرق داشت",
  "آسیب در حمل",
  "ایراد فنی / بسته‌بندی",
  "کسری در ارسال عمده",
  "انصراف مشتری",
  "ارسال اشتباه",
];

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function SaleReturnsPage() {
  const { locationId, channel } = useWorkspace();
  const store = useDemoStore();
  const toast = useToast();

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [invoiceQuery, setInvoiceQuery] = useState("");
  const [pickedSale, setPickedSale] = useState<Sale | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [reason, setReason] = useState(reasons[0]);
  const [restock, setRestock] = useState(true);
  const [detail, setDetail] = useState<SaleReturn | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.saleReturns.filter((item) => {
      if (locationId !== "all" && item.locationId !== locationId) return false;
      if (channel !== "all" && item.channel !== channel) return false;
      if (!q) return true;
      return (
        item.refNo.toLowerCase().includes(q) ||
        item.saleInvoiceNo.toLowerCase().includes(q) ||
        item.customer.toLowerCase().includes(q) ||
        item.reason.includes(q)
      );
    });
  }, [store.saleReturns, locationId, channel, query]);

  const stats = useMemo(() => {
    const total = filtered.reduce((sum, item) => sum + item.amount, 0);
    const pending = filtered.filter((item) => item.status === "pending").length;
    const online = filtered.filter((item) => item.channel === "online").length;
    return { count: filtered.length, total, pending, online };
  }, [filtered]);

  /* --------------------------- ثبت مرجوعی --------------------------- */

  const invoiceMatches = useMemo(() => {
    const q = invoiceQuery.trim().toLowerCase();
    if (!q) return [];
    return store.sales
      .filter(
        (sale) =>
          sale.invoiceNo.toLowerCase().includes(q) ||
          sale.customer.toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [store.sales, invoiceQuery]);

  const pickedLines = useMemo(
    () => (pickedSale ? getSaleLines(pickedSale, store.products) : []),
    [pickedSale, store.products],
  );

  const returnAmount = pickedLines.reduce(
    (sum, line) => sum + (quantities[line.productId] ?? 0) * line.unitPrice,
    0,
  );
  const returnItems = pickedLines.reduce(
    (sum, line) => sum + (quantities[line.productId] ?? 0),
    0,
  );

  const resetForm = () => {
    setPickedSale(null);
    setInvoiceQuery("");
    setQuantities({});
    setReason(reasons[0]);
    setRestock(true);
  };

  const submitReturn = () => {
    if (!pickedSale || returnItems === 0) return;
    const entry = store.recordSaleReturn({
      saleInvoiceNo: pickedSale.invoiceNo,
      customer: pickedSale.customer,
      channel: pickedSale.channel,
      locationId: pickedSale.locationId,
      amount: returnAmount,
      itemCount: returnItems,
      reason,
      lines: restock
        ? pickedLines
            .filter((line) => (quantities[line.productId] ?? 0) > 0)
            .map((line) => ({
              productId: line.productId,
              quantity: quantities[line.productId],
              unitPrice: line.unitPrice,
            }))
        : undefined,
    });
    setOpen(false);
    resetForm();
    toast.success(
      `مرجوعی ${entry.refNo} ثبت شد`,
      restock
        ? `${formatMoney(returnAmount)} · کالا به موجودی ${getLocationName(entry.locationId)} برگشت`
        : `${formatMoney(returnAmount)} · بدون بازگشت به موجودی (کالای معیوب)`,
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="مرجوعی فروش"
        description="درخواست‌های بازگشت کالا از سایت و شعب — بررسی، تأیید و بازگشت به موجودی"
        actions={
          <>
            <HeaderButton
              variant="secondary"
              onClick={() =>
                downloadCsv(
                  "sale-returns",
                  ["شماره", "تاریخ", "فاکتور", "مشتری", "مبلغ", "علت", "وضعیت"],
                  filtered.map((row) => [
                    row.refNo,
                    formatJalaliShort(row.date),
                    row.saleInvoiceNo,
                    row.customer,
                    row.amount,
                    row.reason,
                    saleReturnStatusLabels[row.status],
                  ]),
                )
              }
            >
              خروجی CSV
            </HeaderButton>
            <HeaderButton onClick={() => setOpen(true)}>
              <Plus className="ml-1 size-4" />
              ثبت مرجوعی
            </HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="تعداد مرجوعی"
          value={formatNumber(stats.count)}
          hint="در بازه و فیلتر جاری"
          icon={RotateCcw}
          accent="teal"
        />
        <StatCard
          title="ارزش مرجوعی"
          value={formatMoney(stats.total)}
          hint="مجموع مبلغ برگشتی"
          icon={PackageCheck}
          accent="rose"
        />
        <StatCard
          title="در انتظار بررسی"
          value={formatNumber(stats.pending)}
          hint="نیازمند تأیید یا رد"
          icon={CheckCircle2}
          accent="amber"
        />
        <StatCard
          title="مرجوعی آنلاین"
          value={formatNumber(stats.online)}
          hint="سهم فروش سایت"
          icon={RotateCcw}
          accent="blue"
        />
      </div>

      <Panel
        title="فهرست مرجوعی‌ها"
        description="روی هر ردیف کلیک کنید تا اقلام و اقدام‌ها را ببینید"
        bodyClassName="p-0"
        action={
          <label className="relative">
            <Search className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="شماره، فاکتور یا مشتری…"
              className={`${field} w-56 pr-8`}
            />
          </label>
        }
      >
        {filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-right text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 font-medium">شماره</th>
                  <th className="px-3 py-2.5 font-medium">فاکتور</th>
                  <th className="px-3 py-2.5 font-medium">مشتری</th>
                  <th className="px-3 py-2.5 font-medium">کانال / محل</th>
                  <th className="px-3 py-2.5 font-medium">علت</th>
                  <th className="px-3 py-2.5 font-medium">مبلغ</th>
                  <th className="px-3 py-2.5 font-medium">وضعیت</th>
                  <th className="px-3 py-2.5 font-medium">اقدام</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => setDetail(row)}
                        className="font-medium text-teal-700 hover:underline"
                      >
                        {row.refNo}
                      </button>
                      <div className="text-xs text-slate-500">
                        {formatJalaliShort(row.date)}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-600">
                      {row.saleInvoiceNo}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {row.customer}
                    </td>
                    <td className="px-3 py-2.5">
                      <ChannelBadge channel={row.channel} />
                      <div className="mt-0.5 text-xs text-slate-500">
                        {getLocationName(row.locationId)}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{row.reason}</td>
                    <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                      {formatMoney(row.amount, false)}
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge variant={statusVariant[row.status]}>
                        {saleReturnStatusLabels[row.status]}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5">
                      {row.status === "pending" && (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              store.resolveSaleReturn(row.id, "completed");
                              toast.success(
                                `مرجوعی ${row.refNo} تأیید شد`,
                                "مبلغ به مشتری عودت داده می‌شود",
                              );
                            }}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle2 className="size-3.5" />
                            تأیید
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              store.resolveSaleReturn(row.id, "rejected");
                              toast.info(`مرجوعی ${row.refNo} رد شد`);
                            }}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2 text-xs text-slate-600 hover:bg-slate-50"
                          >
                            <XCircle className="size-3.5" />
                            رد
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {/* ------------------------ جزئیات مرجوعی ------------------------ */}
      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? `مرجوعی ${detail.refNo}` : ""}
      >
        {detail && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <Info label="فاکتور اصلی" value={detail.saleInvoiceNo} />
              <Info label="مشتری" value={detail.customer} />
              <Info label="محل" value={getLocationName(detail.locationId)} />
              <Info label="تاریخ" value={formatJalaliShort(detail.date)} />
              <Info label="تعداد قلم" value={formatNumber(detail.itemCount)} />
              <Info label="مبلغ" value={formatMoney(detail.amount)} />
            </div>
            <div className="rounded-lg bg-slate-50 px-3 py-2 text-slate-700">
              علت: {detail.reason}
            </div>
            <Badge variant={statusVariant[detail.status]}>
              {saleReturnStatusLabels[detail.status]}
            </Badge>
          </div>
        )}
      </Modal>

      {/* ------------------------- ثبت مرجوعی ------------------------- */}
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          resetForm();
        }}
        title="ثبت مرجوعی فروش"
        className="max-w-2xl"
      >
        <div className="space-y-4">
          {!pickedSale ? (
            <>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  شماره فاکتور یا نام مشتری
                </span>
                <input
                  value={invoiceQuery}
                  onChange={(event) => setInvoiceQuery(event.target.value)}
                  placeholder="مثلاً ON-1405-18421"
                  className={field}
                  autoFocus
                />
              </label>
              <div className="space-y-1.5">
                {invoiceMatches.map((sale) => (
                  <button
                    key={sale.id}
                    type="button"
                    onClick={() => {
                      setPickedSale(sale);
                      setQuantities({});
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 text-right hover:border-teal-400 hover:bg-teal-50/40"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-800">
                        {sale.invoiceNo} · {sale.customer}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {formatJalaliShort(sale.date)} ·{" "}
                        {getLocationName(sale.locationId)}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm tabular-nums text-slate-700">
                      {formatMoney(sale.amount, false)}
                    </span>
                  </button>
                ))}
                {invoiceQuery && invoiceMatches.length === 0 && (
                  <p className="py-6 text-center text-sm text-slate-500">
                    فاکتوری با این مشخصات پیدا نشد.
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    {pickedSale.invoiceNo} · {pickedSale.customer}
                  </p>
                  <p className="text-xs text-slate-500">
                    {getLocationName(pickedSale.locationId)} ·{" "}
                    {formatMoney(pickedSale.amount)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPickedSale(null)}
                  className="text-xs text-teal-700 hover:underline"
                >
                  تغییر فاکتور
                </button>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-right text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-2 font-medium">کالا</th>
                      <th className="px-3 py-2 font-medium">خریداری‌شده</th>
                      <th className="px-3 py-2 font-medium">مرجوع</th>
                      <th className="px-3 py-2 font-medium">مبلغ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pickedLines.map((line) => (
                      <tr key={line.productId}>
                        <td className="px-3 py-2 text-slate-800">
                          {line.name}
                        </td>
                        <td className="px-3 py-2 tabular-nums text-slate-500">
                          {formatNumber(line.quantity)}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            max={line.quantity}
                            value={quantities[line.productId] ?? 0}
                            onChange={(event) =>
                              setQuantities((prev) => ({
                                ...prev,
                                [line.productId]: Math.min(
                                  line.quantity,
                                  Math.max(0, Number(event.target.value) || 0),
                                ),
                              }))
                            }
                            className="h-8 w-16 rounded-md border border-slate-200 px-2 text-center tabular-nums"
                          />
                        </td>
                        <td className="px-3 py-2 tabular-nums text-slate-700">
                          {formatMoney(
                            (quantities[line.productId] ?? 0) * line.unitPrice,
                            false,
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-600">
                    علت مرجوعی
                  </span>
                  <select
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    className={field}
                  >
                    {reasons.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex items-end gap-2 pb-1.5 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={restock}
                    onChange={(event) => setRestock(event.target.checked)}
                  />
                  کالا سالم است — به موجودی برگردد
                </label>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-teal-50 px-3 py-2.5">
                <span className="text-sm text-teal-900">
                  {formatNumber(returnItems)} قلم مرجوعی
                </span>
                <span className="text-base font-bold tabular-nums text-teal-900">
                  {formatMoney(returnAmount)}
                </span>
              </div>

              <button
                type="button"
                onClick={submitReturn}
                disabled={returnItems === 0}
                className="h-11 w-full rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                ثبت مرجوعی
              </button>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 px-3 py-2">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 font-medium text-slate-800">{value}</p>
    </div>
  );
}
