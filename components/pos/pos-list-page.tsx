"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Banknote,
  CreditCard,
  Plus,
  Search,
  Store,
  MonitorSmartphone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import { getSessionTotalSales } from "@/lib/data/pos";
import { useDemoStore } from "@/lib/demo/store";
import type { PosSession, PosSessionStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliDateTime,
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

export function PosListPage() {
  const { locationId } = useWorkspace();
  const { posSessions } = useDemoStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<PosSessionStatus | "all">("all");
  const [selected, setSelected] = useState<PosSession | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posSessions
      .filter((session) => {
        if (locationId !== "all" && session.locationId !== locationId) {
          return false;
        }
        if (status !== "all" && session.status !== status) return false;
        if (!q) return true;
        return (
          session.cashier.includes(q) ||
          getLocationName(session.locationId).includes(query) ||
          session.id.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => +new Date(b.openedAt) - +new Date(a.openedAt));
  }, [posSessions, locationId, status, query]);

  const stats = useMemo(() => {
    const open = filtered.filter((s) => s.status === "open");
    const sales = filtered.reduce((sum, s) => sum + getSessionTotalSales(s), 0);
    const cash = filtered.reduce((sum, s) => sum + s.cashSales, 0);
    const card = filtered.reduce((sum, s) => sum + s.cardSales, 0);
    return {
      openCount: open.length,
      sales,
      cash,
      card,
      invoices: filtered.reduce((sum, s) => sum + s.invoiceCount, 0),
    };
  }, [filtered]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="لیست صندوق"
        description="نشست‌های باز و بسته‌شده صندوق شعب حضوری"
        actions={
          <>
            <HeaderButton
              variant="secondary"
              onClick={() => {
                setToast("صندوق جدید برای شعبه انتخاب‌شده باز شد (دمو)");
                window.setTimeout(() => setToast(null), 2200);
              }}
            >
              <Plus className="ml-1.5 size-4" />
              باز کردن صندوق
            </HeaderButton>
            <HeaderButton href="/pos/create">
              <MonitorSmartphone className="ml-1.5 size-4" />
              ورود به صندوق (POS)
            </HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="صندوق باز"
          value={formatNumber(stats.openCount)}
          icon={Store}
          accent="teal"
        />
        <StatCard
          title="فروش نشست‌ها"
          value={formatMoney(stats.sales)}
          hint={`${formatNumber(stats.invoices)} فاکتور`}
          icon={Banknote}
          accent="blue"
        />
        <StatCard
          title="فروش نقد"
          value={formatMoney(stats.cash)}
          icon={Banknote}
          accent="amber"
        />
        <StatCard
          title="فروش کارت"
          value={formatMoney(stats.card)}
          icon={CreditCard}
          accent="slate"
        />
      </div>

      <Panel title="نشست‌های صندوق" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو صندوقدار یا شعبه..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as PosSessionStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="open">باز</option>
            <option value="closed">بسته‌شده</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">شعبه</th>
                <th className="px-3 py-2.5 text-right font-medium">صندوقدار</th>
                <th className="px-3 py-2.5 text-right font-medium">باز شدن</th>
                <th className="px-3 py-2.5 text-right font-medium">بسته شدن</th>
                <th className="px-3 py-2.5 text-right font-medium">فاکتور</th>
                <th className="px-3 py-2.5 text-right font-medium">نقد / کارت</th>
                <th className="px-3 py-2.5 text-right font-medium">جمع فروش</th>
                <th className="px-3 py-2.5 text-right font-medium">موجودی نقد</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((session) => (
                <tr key={session.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {getLocationName(session.locationId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {session.cashier}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-slate-600">
                    {formatJalaliDateTime(session.openedAt)}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-slate-600">
                    {session.closedAt
                      ? formatJalaliDateTime(session.closedAt)
                      : "—"}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {formatNumber(session.invoiceCount)}
                  </td>
                  <td className="px-3 py-2.5 text-xs tabular-nums text-slate-600">
                    <div>{formatMoney(session.cashSales, false)}</div>
                    <div className="text-slate-400">
                      {formatMoney(session.cardSales, false)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(getSessionTotalSales(session), false)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatMoney(session.cashInDrawer, false)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={session.status === "open" ? "success" : "muted"}
                    >
                      {session.status === "open" ? "باز" : "بسته‌شده"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-col items-start gap-1">
                      <button
                        type="button"
                        onClick={() => setSelected(session)}
                        className="text-xs font-medium text-teal-700 hover:underline"
                      >
                        خلاصه شیفت
                      </button>
                      {session.status === "open" && (
                        <Link
                          href="/pos/create"
                          className="text-xs font-medium text-slate-600 hover:underline"
                        >
                          ادامه فروش
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    نشستی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="خلاصه پایان شیفت"
        className="max-w-md"
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <Row
              label="شعبه"
              value={getLocationName(selected.locationId)}
            />
            <Row label="صندوقدار" value={selected.cashier} />
            <Row
              label="تاریخ"
              value={formatJalaliShort(selected.openedAt)}
            />
            <Row
              label="تنخواه اولیه"
              value={formatMoney(selected.openingFloat)}
            />
            <Row label="فروش نقد" value={formatMoney(selected.cashSales)} />
            <Row label="فروش کارت" value={formatMoney(selected.cardSales)} />
            <Row
              label="سایر"
              value={formatMoney(selected.otherSales)}
            />
            <div className="border-t border-slate-100 pt-2">
              <Row
                label="جمع فروش"
                value={formatMoney(getSessionTotalSales(selected))}
                strong
              />
            </div>
            <Row
              label="موجودی نقد صندوق"
              value={formatMoney(selected.cashInDrawer)}
            />
            <Row
              label="تعداد فاکتور"
              value={formatNumber(selected.invoiceCount)}
            />
            {selected.note && (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-slate-600">
                {selected.note}
              </p>
            )}
            {selected.status === "open" && (
              <HeaderButton
                onClick={() => {
                  setSelected(null);
                  setToast("صندوق بسته شد (دمو)");
                  window.setTimeout(() => setToast(null), 2200);
                }}
              >
                بستن صندوق
              </HeaderButton>
            )}
          </div>
        )}
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span
        className={
          strong
            ? "font-semibold tabular-nums text-slate-900"
            : "tabular-nums text-slate-800"
        }
      >
        {value}
      </span>
    </div>
  );
}
