"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  CreditCard,
  Plus,
  Wallet,
} from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { Panel } from "@/components/ui/panel";
import {
  customerCredits,
  walletBalances,
  walletReasonLabels,
  walletTransactions,
} from "@/lib/data/analytics/wallet-ledger";
import { getLocationName } from "@/lib/data/locations";
import { useWorkspace } from "@/lib/workspace/context";
import { matchChannel, matchLocation } from "@/lib/reports/filters";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

type TabId = "ledger" | "adjust" | "credit";

const TABS: Array<{ id: TabId; label: string; icon?: typeof Wallet }> = [
  { id: "ledger", label: "گردش", icon: ArrowDownUp },
  { id: "adjust", label: "شارژ / کسر", icon: Wallet },
  { id: "credit", label: "اعتبار نسیه", icon: CreditCard },
];

const creditStatusLabel = {
  ok: "سالم",
  near_limit: "نزدیک سقف",
  overdue: "معوق",
} as const;

export function WalletOpsPage() {
  const workspace = useWorkspace();
  const [tab, setTab] = useState<TabId>("ledger");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustName, setAdjustName] = useState(walletBalances[0]?.name ?? "");
  const [adjustAmount, setAdjustAmount] = useState("100000");
  const [adjustKind, setAdjustKind] = useState<"deposit" | "withdraw">(
    "deposit",
  );

  const ledger = useMemo(() => {
    const q = query.trim();
    return walletTransactions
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
          tx.customerName.includes(q) ||
          tx.mobile.includes(q) ||
          (tx.orderRef?.includes(q) ?? false)
        );
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [query, workspace.channel, workspace.locationId]);

  const credits = useMemo(() => {
    return customerCredits.filter((row) => {
      if (
        workspace.channel !== "all" &&
        !matchChannel(row.channel, workspace.channel)
      ) {
        return false;
      }
      if (
        workspace.locationId !== "all" &&
        !matchLocation(row.locationId, workspace.locationId)
      ) {
        return false;
      }
      return true;
    });
  }, [workspace.channel, workspace.locationId]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · کیف پول"
        description="گردش کیف پول سایت، شارژ/کسر و اعتبار نسیه"
        actions={
          <HeaderButton href="/analytics/reports/wallet" variant="secondary">
            گزارش کیف پول
          </HeaderButton>
        }
      />

      <OpsTabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "ledger" && (
        <Panel title="گردش کیف پول" description="تراکنش‌های سایت">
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
                  <th className="px-3 py-2 text-right font-medium">مشتری</th>
                  <th className="px-3 py-2 text-right font-medium">نوع</th>
                  <th className="px-3 py-2 text-right font-medium">دلیل</th>
                  <th className="px-3 py-2 text-right font-medium">مبلغ</th>
                  <th className="px-3 py-2 text-right font-medium">موجودی بعد</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledger.map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatJalaliShort(tx.date)}
                    </td>
                    <td className="px-3 py-2.5 font-medium">{tx.customerName}</td>
                    <td className="px-3 py-2.5 text-xs">
                      {tx.kind === "deposit" ? "واریز" : "برداشت"}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {walletReasonLabels[tx.reason]}
                    </td>
                    <td
                      className={
                        tx.kind === "deposit"
                          ? "px-3 py-2.5 tabular-nums text-teal-700"
                          : "px-3 py-2.5 tabular-nums text-rose-600"
                      }
                    >
                      {formatMoney(tx.amount, false)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatMoney(tx.balanceAfter, false)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {ledger.length === 0 && (
              <p className="p-4 text-sm text-slate-500">
                با فیلتر فعلی تراکنشی نیست (کیف پول سایت عمدتاً آنلاین است).
              </p>
            )}
          </div>
        </Panel>
      )}

      {tab === "adjust" && (
        <Panel title="شارژ / کسر" description="عملیات ظاهری روی کیف پول">
          <div className="mb-4 overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">مشتری</th>
                  <th className="px-3 py-2 text-right font-medium">موجودی</th>
                  <th className="px-3 py-2 text-right font-medium">به‌روزرسانی</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {walletBalances.map((b) => (
                  <tr key={b.customerId}>
                    <td className="px-3 py-2.5 font-medium">{b.name}</td>
                    <td className="px-3 py-2.5 tabular-nums text-teal-700">
                      {formatMoney(b.balance, false)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatJalaliShort(b.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={() => setAdjustOpen(true)}
            className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"
          >
            <Plus className="ml-1.5 size-4" />
            ثبت شارژ / کسر
          </button>
        </Panel>
      )}

      {tab === "credit" && (
        <Panel
          title="اعتبار نسیه"
          description="سقف اعتباری مشتریان عمده و حضوری — جدا از کیف پول سایت"
        >
          <div className="mb-3 text-xs text-slate-500">
            {formatNumber(credits.length)} حساب · فیلتر هدر اعمال شده
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">مشتری</th>
                  <th className="px-3 py-2 text-right font-medium">کانال</th>
                  <th className="px-3 py-2 text-right font-medium">شعبه</th>
                  <th className="px-3 py-2 text-right font-medium">سقف</th>
                  <th className="px-3 py-2 text-right font-medium">مصرف</th>
                  <th className="px-3 py-2 text-right font-medium">مانده</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {credits.map((c) => (
                  <tr key={c.id}>
                    <td className="px-3 py-2.5 font-medium">{c.name}</td>
                    <td className="px-3 py-2.5">
                      <ChannelBadge channel={c.channel} />
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {getLocationName(c.locationId)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatMoney(c.creditLimit, false)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatMoney(c.used, false)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-teal-700">
                      {formatMoney(c.available, false)}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      {creditStatusLabel[c.status]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {credits.length === 0 && (
              <p className="p-4 text-sm text-slate-500">
                با فیلتر فعلی حساب اعتباری نیست.
              </p>
            )}
          </div>
        </Panel>
      )}

      <Modal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        title="شارژ / کسر کیف پول"
      >
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">مشتری</span>
            <select
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={adjustName}
              onChange={(e) => setAdjustName(e.target.value)}
            >
              {walletBalances.map((b) => (
                <option key={b.customerId} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">نوع</span>
            <select
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={adjustKind}
              onChange={(e) =>
                setAdjustKind(e.target.value as "deposit" | "withdraw")
              }
            >
              <option value="deposit">شارژ</option>
              <option value="withdraw">کسر</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">مبلغ (تومان)</span>
            <input
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              value={adjustAmount}
              onChange={(e) => setAdjustAmount(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="h-9 w-full rounded-lg bg-teal-700 text-sm font-medium text-white"
            onClick={() => {
              setAdjustOpen(false);
              showToast(
                `${adjustKind === "deposit" ? "شارژ" : "کسر"} ${formatMoney(Number(adjustAmount) || 0, false)} برای «${adjustName}» ثبت شد (دمو)`,
              );
            }}
          >
            ذخیره
          </button>
        </div>
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
