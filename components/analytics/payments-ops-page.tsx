"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CreditCard, Store } from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import {
  paymentMethodLabels,
  paymentStatusLabels,
  paymentTransactions,
} from "@/lib/data/analytics/payments-coupons";
import { getLocationName } from "@/lib/data/locations";
import { posSessions } from "@/lib/data/pos";
import { useWorkspace } from "@/lib/workspace/context";
import { matchChannel, matchLocation } from "@/lib/reports/filters";
import {
  formatJalaliShort,
  formatMoney,
} from "@/lib/utils/format";

type TabId = "transactions" | "pos";

const TABS: Array<{ id: TabId; label: string; icon?: typeof CreditCard }> = [
  { id: "transactions", label: "تراکنش‌ها", icon: CreditCard },
  { id: "pos", label: "نشست صندوق", icon: Store },
];

export function PaymentsOpsPage() {
  const workspace = useWorkspace();
  const [tab, setTab] = useState<TabId>("transactions");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim();
    return paymentTransactions
      .filter((tx) => {
        if (
          workspace.channel !== "all" &&
          !matchChannel(tx.channel, workspace.channel)
        ) {
          return false;
        }
        if (
          workspace.locationId !== "all" &&
          !matchLocation(tx.locationId, workspace.locationId)
        ) {
          return false;
        }
        if (!q) return true;
        return (
          tx.customer.includes(q) ||
          tx.orderRef.includes(q) ||
          (tx.trackingCode?.includes(q) ?? false)
        );
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [query, workspace.channel, workspace.locationId]);

  const sessions = useMemo(() => {
    return posSessions.filter((s) => {
      if (
        workspace.locationId !== "all" &&
        !matchLocation(s.locationId, workspace.locationId)
      ) {
        return false;
      }
      return true;
    });
  }, [workspace.locationId]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · پرداخت‌ها"
        description="مدیریت تراکنش و لینک به نشست‌های صندوق"
        actions={
          <>
            <HeaderButton href="/analytics/reports/payments" variant="secondary">
              گزارش پرداخت
            </HeaderButton>
            <HeaderButton href="/account/payment-account-report" variant="secondary">
              خزانه
            </HeaderButton>
          </>
        }
      />

      <OpsTabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "transactions" && (
        <Panel title="تراکنش‌های پرداخت" description="فیلتر هدر اعمال می‌شود">
          <div className="mb-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو…"
              className="h-9 w-full max-w-sm rounded-lg border border-slate-200 px-3 text-sm"
            />
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  <th className="px-3 py-2 text-right font-medium">سفارش</th>
                  <th className="px-3 py-2 text-right font-medium">مشتری</th>
                  <th className="px-3 py-2 text-right font-medium">روش</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">مبلغ</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatJalaliShort(tx.date)}
                    </td>
                    <td className="px-3 py-2.5 text-xs">{tx.orderRef}</td>
                    <td className="px-3 py-2.5 font-medium">{tx.customer}</td>
                    <td className="px-3 py-2.5 text-xs">
                      {paymentMethodLabels[tx.method]}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {paymentStatusLabels[tx.status]}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatMoney(tx.amount, false)}
                    </td>
                    <td className="px-3 py-2.5">
                      <ChannelBadge channel={tx.channel} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "pos" && (
        <Panel
          title="نشست‌های صندوق"
          description="پرداخت نقد/کارت به نشست POS وصل است"
        >
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">شناسه</th>
                  <th className="px-3 py-2 text-right font-medium">شعبه</th>
                  <th className="px-3 py-2 text-right font-medium">صندوقدار</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">لینک</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessions.map((s) => (
                  <tr key={s.id}>
                    <td className="px-3 py-2.5 font-mono text-xs">{s.id}</td>
                    <td className="px-3 py-2.5">
                      {getLocationName(s.locationId)}
                    </td>
                    <td className="px-3 py-2.5">{s.cashier}</td>
                    <td className="px-3 py-2.5 text-xs">{s.status}</td>
                    <td className="px-3 py-2.5">
                      <Link
                        href="/pos"
                        className="text-xs text-teal-700 hover:underline"
                      >
                        لیست صندوق
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}
