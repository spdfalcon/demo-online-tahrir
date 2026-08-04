import type {
  AnalyticsFilterState,
  AnalyticsKpi,
  NamedValue,
  SeriesPoint,
} from "@/lib/analytics/types";
import {
  analyticsPresetLabel,
  eachDayInRange,
  inAnalyticsRange,
} from "@/lib/analytics/filters";
import {
  customerCredits,
  walletBalances,
  walletReasonColors,
  walletReasonLabels,
  walletTransactions,
  type CustomerCreditRow,
  type WalletReason,
  type WalletTransaction,
} from "@/lib/data/analytics/wallet-ledger";
import { matchChannel, matchLocation } from "@/lib/reports/filters";

export type WalletReportPayload = {
  meta: { id: "wallet"; title: string; kind: "B" };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  creditKpis: AnalyticsKpi[];
  dailyTrend: SeriesPoint[];
  kindMix: NamedValue[];
  reasonMix: NamedValue[];
  transactions: WalletTransaction[];
  balances: typeof walletBalances;
  credits: CustomerCreditRow[];
};

function filterTx(filter: AnalyticsFilterState): WalletTransaction[] {
  return walletTransactions.filter((tx) => {
    if (!inAnalyticsRange(tx.date, filter.datePreset)) return false;
    // Site wallet is online-first; still allow location filter softly
    if (filter.locationId !== "all" && filter.locationId !== "LOC-ON") {
      // keep empty-ish for pure branch filter on site wallet
      if (tx.locationId !== filter.locationId) return false;
    } else if (!matchLocation(tx.locationId, filter.locationId)) {
      return false;
    }
    if (!matchChannel(tx.channel, filter.channel)) return false;
    return true;
  });
}

function filterCredits(filter: AnalyticsFilterState): CustomerCreditRow[] {
  return customerCredits.filter((row) => {
    if (!matchLocation(row.locationId, filter.locationId)) return false;
    if (!matchChannel(row.channel, filter.channel)) return false;
    return true;
  });
}

export function buildWalletAnalyticsPayload(
  filter: AnalyticsFilterState,
): WalletReportPayload {
  const transactions = filterTx(filter).sort(
    (a, b) => +new Date(b.date) - +new Date(a.date),
  );
  const credits = filterCredits(filter);

  const deposits = transactions
    .filter((t) => t.kind === "deposit")
    .reduce((s, t) => s + t.amount, 0);
  const withdraws = transactions
    .filter((t) => t.kind === "withdraw")
    .reduce((s, t) => s + t.amount, 0);

  // Balances are online-wallet; when channel=instore show reduced set / empty hint via scale
  const showOnlineWallet =
    filter.channel === "all" || filter.channel === "online";
  const balances = showOnlineWallet
    ? walletBalances.filter((b) => b.balance > 0)
    : [];
  const totalBalance = balances.reduce((s, b) => s + b.balance, 0);
  const walletsWithBalance = balances.length;

  const days = eachDayInRange(filter.datePreset).slice(-14);
  const dailyTrend: SeriesPoint[] = days.map((date) => {
    const dayTx = transactions.filter((t) => t.date.startsWith(date));
    const deposit = dayTx
      .filter((t) => t.kind === "deposit")
      .reduce((s, t) => s + t.amount, 0);
    const withdraw = dayTx
      .filter((t) => t.kind === "withdraw")
      .reduce((s, t) => s + t.amount, 0);
    const label = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(`${date}T12:00:00`));
    return { label, deposit, withdraw };
  });

  const kindMix: NamedValue[] = [
    { name: "واریز", value: deposits, color: "#0f766e" },
    { name: "برداشت", value: withdraws, color: "#e11d48" },
  ];

  const reasonTotals: Partial<Record<WalletReason, number>> = {};
  for (const t of transactions) {
    reasonTotals[t.reason] = (reasonTotals[t.reason] ?? 0) + t.amount;
  }
  const reasonMix: NamedValue[] = (
    Object.keys(reasonTotals) as WalletReason[]
  ).map((r) => ({
    name: walletReasonLabels[r],
    value: reasonTotals[r] ?? 0,
    color: walletReasonColors[r],
  }));

  const creditUsed = credits.reduce((s, c) => s + c.used, 0);
  const creditLimit = credits.reduce((s, c) => s + c.creditLimit, 0);
  const creditAvailable = credits.reduce((s, c) => s + c.available, 0);

  const kpis: AnalyticsKpi[] = [
    {
      id: "balance",
      title: "موجودی کل کیف پول",
      value: totalBalance,
      format: "money",
      hint: showOnlineWallet
        ? `${walletsWithBalance} کیف فعال`
        : "کیف پول سایت فقط آنلاین است",
      accent: "teal",
    },
    {
      id: "deposit",
      title: "واریز دوره",
      value: deposits,
      format: "money",
      hint: `بازه ${analyticsPresetLabel(filter.datePreset)}`,
      accent: "blue",
    },
    {
      id: "withdraw",
      title: "برداشت دوره",
      value: withdraws,
      format: "money",
      hint: "عمدتاً پرداخت سفارش",
      accent: "rose",
    },
    {
      id: "wallets",
      title: "کیف دارای موجودی",
      value: walletsWithBalance,
      format: "number",
      hint: "فروشگاه آنلاین",
      accent: "violet",
    },
  ];

  const creditKpis: AnalyticsKpi[] = [
    {
      id: "credit-accounts",
      title: "حساب‌های اعتباری",
      value: credits.length,
      format: "number",
      hint: "عمده و حضوری",
      accent: "amber",
    },
    {
      id: "credit-limit",
      title: "سقف اعتبار",
      value: creditLimit,
      format: "money",
      accent: "slate",
    },
    {
      id: "credit-used",
      title: "مصرف‌شده",
      value: creditUsed,
      format: "money",
      accent: "rose",
    },
    {
      id: "credit-avail",
      title: "مانده اعتبار",
      value: creditAvailable,
      format: "money",
      accent: "teal",
    },
  ];

  return {
    meta: { id: "wallet", title: "کیف پول", kind: "B" },
    filterApplied: filter,
    empty:
      transactions.length === 0 &&
      balances.length === 0 &&
      credits.length === 0,
    kpis,
    creditKpis,
    dailyTrend,
    kindMix,
    reasonMix,
    transactions,
    balances,
    credits,
  };
}
