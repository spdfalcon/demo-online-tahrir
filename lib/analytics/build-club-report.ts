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
  CLUB_LEVELS,
  clubLevelColor,
  clubLevelLabel,
  clubMembers,
  clubPointEvents,
  pointSourceColors,
  pointSourceLabels,
  type ClubLevelId,
  type ClubPointEvent,
  type PointSource,
} from "@/lib/data/analytics/club-members";
import { getLocationName } from "@/lib/data/locations";
import { matchChannel, matchLocation } from "@/lib/reports/filters";

export type ClubReportPayload = {
  meta: { id: "club"; title: string; kind: "B" };
  filterApplied: AnalyticsFilterState;
  empty: boolean;
  kpis: AnalyticsKpi[];
  dailyTrend: SeriesPoint[];
  levelDistribution: NamedValue[];
  sourceMix: NamedValue[];
  channelMix: NamedValue[];
  events: ClubPointEvent[];
  topMembers: Array<{
    code: string;
    name: string;
    mobile: string;
    level: ClubLevelId;
    levelLabel: string;
    levelColor: string;
    pointsAvailable: number;
    pointsLifetime: number;
    joinedAt: string;
  }>;
};

function filterEvents(
  filter: AnalyticsFilterState,
): ClubPointEvent[] {
  return clubPointEvents.filter((ev) => {
    if (!inAnalyticsRange(ev.date, filter.datePreset)) return false;
    if (!matchLocation(ev.locationId, filter.locationId)) return false;
    if (!matchChannel(ev.channel, filter.channel)) return false;
    return true;
  });
}

export function buildClubAnalyticsPayload(
  filter: AnalyticsFilterState,
): ClubReportPayload {
  const events = filterEvents(filter).sort(
    (a, b) => +new Date(b.date) - +new Date(a.date),
  );

  const earned = events
    .filter((e) => e.points > 0)
    .reduce((s, e) => s + e.points, 0);
  const redeemed = Math.abs(
    events.filter((e) => e.points < 0).reduce((s, e) => s + e.points, 0),
  );

  const memberPool = clubMembers.filter((m) => {
    if (filter.channel !== "all" && m.preferredChannel !== filter.channel) {
      // still include if they have events in filtered set
      return events.some((e) => e.customerId === m.customerId);
    }
    if (filter.locationId !== "all") {
      return (
        m.homeLocationId === filter.locationId ||
        events.some((e) => e.customerId === m.customerId)
      );
    }
    return true;
  });

  const activeMembers = memberPool.length;
  const rewardsActive = 3;

  const days = eachDayInRange(filter.datePreset).slice(-14);
  const dailyTrend: SeriesPoint[] = days.map((date) => {
    const dayEvents = events.filter((e) => e.date.startsWith(date));
    const earn = dayEvents
      .filter((e) => e.points > 0)
      .reduce((s, e) => s + e.points, 0);
    const spend = Math.abs(
      dayEvents.filter((e) => e.points < 0).reduce((s, e) => s + e.points, 0),
    );
    const label = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(`${date}T12:00:00`));
    return { label, earn, redeem: spend };
  });

  const levelCounts: Record<ClubLevelId, number> = {
    bronze: 0,
    silver: 0,
    gold: 0,
    platinum: 0,
  };
  for (const m of memberPool) {
    levelCounts[m.level] += 1;
  }
  const levelDistribution: NamedValue[] = CLUB_LEVELS.map((l) => ({
    name: l.label,
    value: levelCounts[l.id],
    color: l.color,
  }));

  const sourceTotals: Partial<Record<PointSource, number>> = {};
  for (const e of events) {
    if (e.points <= 0) continue;
    sourceTotals[e.source] = (sourceTotals[e.source] ?? 0) + e.points;
  }
  const sourceMix: NamedValue[] = (
    Object.keys(sourceTotals) as PointSource[]
  ).map((src) => ({
    name: pointSourceLabels[src],
    value: sourceTotals[src] ?? 0,
    color: pointSourceColors[src],
  }));

  const onlinePts = events
    .filter((e) => e.channel === "online" && e.points > 0)
    .reduce((s, e) => s + e.points, 0);
  const posPts = events
    .filter((e) => e.channel === "instore" && e.points > 0)
    .reduce((s, e) => s + e.points, 0);
  const wholesalePts = events
    .filter((e) => e.channel === "wholesale" && e.points > 0)
    .reduce((s, e) => s + e.points, 0);

  const channelMix: NamedValue[] = [
    { name: "آنلاین", value: onlinePts, color: "#0f766e" },
    { name: "صندوق حضوری", value: posPts, color: "#d97706" },
    { name: "عمده", value: wholesalePts, color: "#2563eb" },
  ].filter((x) => x.value > 0);

  const topMembers = [...memberPool]
    .sort((a, b) => b.pointsAvailable - a.pointsAvailable)
    .slice(0, 10)
    .map((m) => ({
      code: m.code,
      name: m.name,
      mobile: m.mobile,
      level: m.level,
      levelLabel: clubLevelLabel(m.level),
      levelColor: clubLevelColor(m.level),
      pointsAvailable: m.pointsAvailable,
      pointsLifetime: m.pointsLifetime,
      joinedAt: m.joinedAt,
    }));

  const locHint =
    filter.locationId === "all"
      ? "همه شعب"
      : getLocationName(filter.locationId);

  const kpis: AnalyticsKpi[] = [
    {
      id: "members",
      title: "اعضای فعال",
      value: activeMembers,
      format: "number",
      hint: `بازه ${analyticsPresetLabel(filter.datePreset)}`,
      accent: "violet",
    },
    {
      id: "earned",
      title: "امتیاز صادرشده",
      value: earned,
      format: "number",
      hint: locHint,
      accent: "amber",
    },
    {
      id: "redeemed",
      title: "امتیاز مصرف‌شده",
      value: redeemed,
      format: "number",
      hint: "بازخرید پاداش",
      accent: "rose",
    },
    {
      id: "net",
      title: "خالص امتیاز دوره",
      value: earned - redeemed,
      format: "number",
      hint: "صادر − مصرف",
      accent: "teal",
    },
    {
      id: "pos",
      title: "امتیاز صندوق",
      value: posPts,
      format: "number",
      hint: "منبع POS در فیلتر فعلی",
      accent: "amber",
    },
    {
      id: "rewards",
      title: "پاداش فعال",
      value: rewardsActive,
      format: "number",
      hint: "قابل بازخرید",
      accent: "blue",
    },
  ];

  return {
    meta: { id: "club", title: "باشگاه مشتریان", kind: "B" },
    filterApplied: filter,
    empty: events.length === 0 && memberPool.length === 0,
    kpis,
    dailyTrend,
    levelDistribution,
    sourceMix,
    channelMix,
    events,
    topMembers,
  };
}
