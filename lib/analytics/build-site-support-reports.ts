import type {
  AnalyticsFilterState,
  AnalyticsKpi,
  NamedValue,
  SeriesPoint,
} from "@/lib/analytics/types";
import {
  analyticsPresetLabel,
  inAnalyticsRange,
} from "@/lib/analytics/filters";
import {
  bannerKindLabels,
  contactMessages,
  faqItems,
  logSourceLabels,
  newsletterSubscribers,
  siteBanners,
  stockAlerts,
  systemLogs,
  type ContactMessage,
  type FaqItem,
  type SiteBanner,
  type StockAlert,
  type SystemLogRow,
} from "@/lib/data/analytics/site-support";
import {
  crmTicketPriorityLabels,
  crmTicketStatusLabels,
  crmTickets,
} from "@/lib/data/crm";
import { getLocationName } from "@/lib/data/locations";
import { matchChannel, matchLocation } from "@/lib/reports/filters";
import type { CrmTicket } from "@/lib/types";

export type SiteReportPayload = {
  meta: { id: "site"; title: string; kind: "A"; onlineOnly: true };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  kindMix: NamedValue[];
  clickBars: SeriesPoint[];
  banners: SiteBanner[];
};

export type AlertsReportPayload = {
  meta: { id: "alerts"; title: string; kind: "C" };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  stockAlerts: StockAlert[];
  newsletter: typeof newsletterSubscribers;
  sourceMix: NamedValue[];
  locationMix: NamedValue[];
};

export type SupportReportPayload = {
  meta: { id: "support"; title: string; kind: "C" };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  ticketStatus: NamedValue[];
  channelMix: NamedValue[];
  tickets: CrmTicket[];
  faqs: FaqItem[];
  contacts: ContactMessage[];
};

export type LogsReportPayload = {
  meta: { id: "logs"; title: string; kind: "C" };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  sourceMix: NamedValue[];
  dailyTrend: SeriesPoint[];
  rows: SystemLogRow[];
};

export function buildSiteAnalyticsPayload(
  filter: AnalyticsFilterState,
): SiteReportPayload {
  const banners = siteBanners.filter(
    (b) =>
      inAnalyticsRange(`${b.startsAt}T12:00:00`, filter.datePreset) ||
      b.active,
  );
  const active = banners.filter((b) => b.active).length;
  const clicks = banners.reduce((s, b) => s + b.clicks, 0);
  const impressions = banners.reduce((s, b) => s + b.impressions, 0);
  const ctr =
    impressions > 0 ? Math.round((clicks / impressions) * 1000) / 10 : 0;

  const kindMix: NamedValue[] = (
    ["slider", "banner", "campaign"] as const
  ).map((k) => ({
    name: bannerKindLabels[k],
    value: banners.filter((b) => b.kind === k).length,
    color:
      k === "slider" ? "#0f766e" : k === "banner" ? "#2563eb" : "#7c3aed",
  }));

  const clickBars: SeriesPoint[] = [...banners]
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 6)
    .map((b) => ({
      name: b.title.length > 16 ? `${b.title.slice(0, 14)}…` : b.title,
      clicks: b.clicks,
      impressions: b.impressions,
    }));

  return {
    meta: { id: "site", title: "تنظیمات سایت", kind: "A", onlineOnly: true },
    filterApplied: { ...filter, channel: "online", locationId: "LOC-ON" },
    empty: banners.length === 0,
    kpis: [
      {
        id: "active",
        title: "محتوای فعال",
        value: active,
        format: "number",
        accent: "teal",
      },
      {
        id: "total",
        title: "کل آیتم‌ها",
        value: banners.length,
        format: "number",
        accent: "blue",
      },
      {
        id: "clicks",
        title: "کلیک",
        value: clicks,
        format: "number",
        hint: analyticsPresetLabel(filter.datePreset),
        accent: "violet",
      },
      {
        id: "ctr",
        title: "CTR",
        value: ctr,
        format: "percent",
        accent: "amber",
      },
    ],
    kindMix,
    clickBars,
    banners: banners.sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

export function buildAlertsAnalyticsPayload(
  filter: AnalyticsFilterState,
): AlertsReportPayload {
  const alerts = stockAlerts.filter((a) => {
    if (!inAnalyticsRange(a.createdAt, filter.datePreset)) return false;
    if (!matchLocation(a.locationId, filter.locationId)) return false;
    return true;
  });

  const newsletter = newsletterSubscribers.filter((n) =>
    inAnalyticsRange(n.subscribedAt, filter.datePreset),
  );

  const sourceMix: NamedValue[] = [
    {
      name: "فوتر",
      value: newsletter.filter((n) => n.source === "footer").length,
      color: "#0f766e",
    },
    {
      name: "تسویه",
      value: newsletter.filter((n) => n.source === "checkout").length,
      color: "#2563eb",
    },
    {
      name: "پاپ‌آپ",
      value: newsletter.filter((n) => n.source === "popup").length,
      color: "#d97706",
    },
  ];

  const locCounts = new Map<string, number>();
  for (const a of alerts) {
    const name = getLocationName(a.locationId);
    locCounts.set(name, (locCounts.get(name) ?? 0) + 1);
  }
  const locColors = ["#e11d48", "#d97706", "#2563eb", "#0f766e", "#7c3aed"];
  const locationMix: NamedValue[] = [...locCounts.entries()].map(
    ([name, value], i) => ({
      name,
      value,
      color: locColors[i % locColors.length],
    }),
  );

  return {
    meta: { id: "alerts", title: "اطلاع‌رسانی", kind: "C" },
    filterApplied: filter,
    empty: alerts.length === 0 && newsletter.length === 0,
    kpis: [
      {
        id: "stock",
        title: "هشدار موجودی",
        value: alerts.length,
        format: "number",
        hint: "per شعبه",
        accent: "rose",
      },
      {
        id: "subs",
        title: "مشترک خبرنامه",
        value: newsletter.filter((n) => n.status === "active").length,
        format: "number",
        accent: "teal",
      },
      {
        id: "unsub",
        title: "لغو اشتراک",
        value: newsletter.filter((n) => n.status === "unsubscribed").length,
        format: "number",
        accent: "slate",
      },
      {
        id: "crit",
        title: "بحرانی (qty≤۵)",
        value: alerts.filter((a) => a.qty <= 5).length,
        format: "number",
        accent: "amber",
      },
    ],
    stockAlerts: alerts,
    newsletter,
    sourceMix,
    locationMix,
  };
}

export function buildSupportAnalyticsPayload(
  filter: AnalyticsFilterState,
): SupportReportPayload {
  const tickets = crmTickets.filter((t) => {
    if (!inAnalyticsRange(t.createdAt, filter.datePreset)) return false;
    if (!matchLocation(t.locationId, filter.locationId)) return false;
    if (!matchChannel(t.channel, filter.channel)) return false;
    return true;
  });

  const contacts = contactMessages.filter((c) =>
    inAnalyticsRange(c.createdAt, filter.datePreset),
  );

  const open = tickets.filter(
    (t) => t.status === "open" || t.status === "pending",
  ).length;

  const ticketStatus: NamedValue[] = (
    ["open", "pending", "resolved", "closed"] as const
  ).map((st) => ({
    name: crmTicketStatusLabels[st],
    value: tickets.filter((t) => t.status === st).length,
    color:
      st === "open"
        ? "#e11d48"
        : st === "pending"
          ? "#f59e0b"
          : st === "resolved"
            ? "#0f766e"
            : "#64748b",
  }));

  const channelColors: Record<string, string> = {
    online: "#0f766e",
    instore: "#d97706",
    wholesale: "#7c3aed",
  };
  const channelCounts = new Map<string, number>();
  for (const t of tickets) {
    channelCounts.set(t.channel, (channelCounts.get(t.channel) ?? 0) + 1);
  }
  const channelMix: NamedValue[] = [...channelCounts.entries()].map(
    ([ch, value]) => ({
      name:
        ch === "online"
          ? "آنلاین"
          : ch === "instore"
            ? "حضوری"
            : ch === "wholesale"
              ? "عمده"
              : ch,
      value,
      color: channelColors[ch] ?? "#64748b",
    }),
  );

  return {
    meta: { id: "support", title: "پشتیبانی", kind: "C" },
    filterApplied: filter,
    empty: tickets.length === 0 && contacts.length === 0,
    kpis: [
      {
        id: "open",
        title: "تیکت باز",
        value: open,
        format: "number",
        accent: "rose",
      },
      {
        id: "all",
        title: "تیکت بازه",
        value: tickets.length,
        format: "number",
        hint: analyticsPresetLabel(filter.datePreset),
        accent: "blue",
      },
      {
        id: "faq",
        title: "FAQ منتشرشده",
        value: faqItems.filter((f) => f.published).length,
        format: "number",
        accent: "teal",
      },
      {
        id: "contact",
        title: "پیام تماس",
        value: contacts.filter((c) => c.status === "new").length,
        format: "number",
        hint: "جدید",
        accent: "amber",
      },
    ],
    ticketStatus,
    channelMix,
    tickets: tickets.sort(
      (a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt),
    ),
    faqs: faqItems,
    contacts,
  };
}

export function buildLogsAnalyticsPayload(
  filter: AnalyticsFilterState,
): LogsReportPayload {
  let rows = systemLogs.filter((l) =>
    inAnalyticsRange(l.at, filter.datePreset),
  );

  if (filter.channel === "online") {
    rows = rows.filter(
      (l) => l.source === "api" || l.source === "admin" || l.source === "system",
    );
  } else if (filter.channel === "instore") {
    rows = rows.filter((l) => l.source === "branch" || l.source === "system");
  }

  const sourceMix: NamedValue[] = (
    ["admin", "api", "system", "branch"] as const
  ).map((s) => ({
    name: logSourceLabels[s],
    value: rows.filter((r) => r.source === s).length,
    color:
      s === "admin"
        ? "#2563eb"
        : s === "api"
          ? "#0f766e"
          : s === "system"
            ? "#64748b"
            : "#d97706",
  }));

  const byDay = new Map<string, number>();
  for (const r of rows) {
    const d = r.at.slice(0, 10);
    byDay.set(d, (byDay.get(d) ?? 0) + 1);
  }
  const dailyTrend: SeriesPoint[] = [...byDay.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({
      label: new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(`${date}T12:00:00`)),
      count,
    }));

  return {
    meta: { id: "logs", title: "لاگ سیستم", kind: "C" },
    filterApplied: filter,
    empty: rows.length === 0,
    kpis: [
      {
        id: "total",
        title: "رویدادها",
        value: rows.length,
        format: "number",
        hint: analyticsPresetLabel(filter.datePreset),
        accent: "slate",
      },
      {
        id: "api",
        title: "API",
        value: rows.filter((r) => r.source === "api").length,
        format: "number",
        accent: "teal",
      },
      {
        id: "branch",
        title: "شعبه",
        value: rows.filter((r) => r.source === "branch").length,
        format: "number",
        accent: "amber",
      },
      {
        id: "admin",
        title: "ادمین",
        value: rows.filter((r) => r.source === "admin").length,
        format: "number",
        accent: "blue",
      },
    ],
    sourceMix,
    dailyTrend,
    rows: rows.sort((a, b) => +new Date(b.at) - +new Date(a.at)),
  };
}

export { crmTicketPriorityLabels, getLocationName };
