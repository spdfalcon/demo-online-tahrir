import { purchases } from "@/lib/data/purchases";
import { sales } from "@/lib/data/sales";
import { stockAlerts } from "@/lib/data/stock-alerts";
import type { Channel, DatePreset, LocationId, Sale } from "@/lib/types";

export const DEMO_TODAY = "2026-08-02";

function startOfDay(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`);
}

function endOfDay(isoDate: string) {
  return new Date(`${isoDate}T23:59:59`);
}

function getRange(preset: DatePreset) {
  const today = startOfDay(DEMO_TODAY);
  if (preset === "today") {
    return { from: today, to: endOfDay(DEMO_TODAY) };
  }
  if (preset === "7d") {
    const from = new Date(today);
    from.setDate(from.getDate() - 6);
    return { from, to: endOfDay(DEMO_TODAY) };
  }
  const from = new Date("2026-07-01T00:00:00");
  return { from, to: endOfDay(DEMO_TODAY) };
}

function inRange(date: string, preset: DatePreset) {
  const value = new Date(date).getTime();
  const { from, to } = getRange(preset);
  return value >= from.getTime() && value <= to.getTime();
}

export function filterByWorkspace<T extends { locationId: LocationId; date?: string; channel?: Channel }>(
  rows: T[],
  locationId: LocationId | "all",
  preset: DatePreset,
  channel: Channel | "all" = "all",
) {
  return rows.filter((row) => {
    if (locationId !== "all" && row.locationId !== locationId) return false;
    if (channel !== "all" && row.channel && row.channel !== channel) return false;
    if (row.date && !inRange(row.date, preset)) return false;
    return true;
  });
}

function yesterdaySales(locationId: LocationId | "all") {
  const y = "2026-08-01";
  return sales.filter((sale) => {
    if (locationId !== "all" && sale.locationId !== locationId) return false;
    return sale.date.startsWith(y);
  });
}

export function getHomeMetrics(
  locationId: LocationId | "all",
  preset: DatePreset,
  channel: Channel | "all" = "all",
) {
  const filteredSales = filterByWorkspace(sales, locationId, preset, channel);
  const todaySales = filterByWorkspace(sales, locationId, "today", channel);
  const monthSales = filterByWorkspace(sales, locationId, "month", channel);
  const filteredPurchases = filterByWorkspace(purchases, locationId, preset);

  const todayAmount = sumAmount(todaySales);
  const yesterdayAmount = sumAmount(yesterdaySales(locationId).filter((s) =>
    channel === "all" ? true : s.channel === channel,
  ));
  const monthAmount = sumAmount(monthSales);
  const monthCost = monthSales.reduce((acc, sale) => acc + sale.cost, 0);
  const approxProfit = monthAmount - monthCost;

  const openOnlineOrders = sales.filter((sale) => {
    if (sale.channel !== "online") return false;
    if (locationId !== "all" && sale.locationId !== locationId) return false;
    return (
      sale.shipmentStatus === "queued" ||
      sale.shipmentStatus === "preparing" ||
      sale.shipmentStatus === "shipped"
    );
  }).length;

  const lowStock = stockAlerts.filter((item) =>
    locationId === "all" ? true : item.locationId === locationId,
  );

  const channelBreakdown = (["online", "instore", "wholesale"] as Channel[]).map(
    (key) => {
      const rows = filteredSales.filter((sale) => sale.channel === key);
      return {
        key,
        amount: sumAmount(rows),
        count: rows.length,
      };
    },
  );

  const locationIds: LocationId[] = [
    "LOC-ON",
    "LOC-VN",
    "LOC-EK",
    "LOC-SH",
  ];

  const salesByLocation = locationIds
    .filter((id) => locationId === "all" || locationId === id)
    .map((id) => {
      const rows = filteredSales.filter((sale) => sale.locationId === id);
      return {
        locationId: id,
        amount: sumAmount(rows),
        count: rows.length,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  const dailyChannelSeries = buildDailyChannelSeries(filteredSales, preset);

  const todayGrowth =
    yesterdayAmount === 0
      ? 100
      : ((todayAmount - yesterdayAmount) / yesterdayAmount) * 100;

  return {
    todayAmount,
    todayCount: todaySales.length,
    todayGrowth,
    monthAmount,
    monthCount: monthSales.length,
    approxProfit,
    openOnlineOrders,
    lowStockCount: lowStock.length,
    lowStock: lowStock.slice(0, 10),
    channelBreakdown,
    salesByLocation,
    dailyChannelSeries,
    latestSales: [...filteredSales]
      .sort((a, b) => +new Date(b.date) - +new Date(a.date))
      .slice(0, 8),
    latestPurchases: [...filteredPurchases]
      .sort((a, b) => +new Date(b.date) - +new Date(a.date))
      .slice(0, 8),
  };
}

function sumAmount(rows: Sale[]) {
  return rows.reduce((acc, sale) => acc + sale.amount, 0);
}

function buildDailyChannelSeries(rows: Sale[], preset: DatePreset) {
  const days = preset === "today" ? 1 : preset === "7d" ? 7 : 14;
  const series: {
    date: string;
    label: string;
    online: number;
    instore: number;
    wholesale: number;
  }[] = [];

  for (let i = days - 1; i >= 0; i -= 1) {
    const day = new Date(`${DEMO_TODAY}T00:00:00`);
    day.setDate(day.getDate() - i);
    const key = day.toISOString().slice(0, 10);
    const dayRows = rows.filter((sale) => sale.date.startsWith(key));
    series.push({
      date: key,
      label: new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        month: "numeric",
        day: "numeric",
      }).format(day),
      online: sumAmount(dayRows.filter((s) => s.channel === "online")),
      instore: sumAmount(dayRows.filter((s) => s.channel === "instore")),
      wholesale: sumAmount(dayRows.filter((s) => s.channel === "wholesale")),
    });
  }

  return series;
}
