import {
  getCountStats,
  inventoryCounts,
  inventoryCountStatusLabels,
} from "@/lib/data/inventory";
import { getLocationName } from "@/lib/data/locations";
import type { LocationId } from "@/lib/types";

/** خلاصه دوره‌های انبارگردانی برای گزارش انبار. */
export function getInventoryCountsSummary(
  locationId: LocationId | "all" = "all",
) {
  const scoped =
    locationId === "all"
      ? inventoryCounts
      : inventoryCounts.filter((c) => c.locationId === locationId);

  return scoped.map((c) => {
    const stats = getCountStats(c);
    return {
      id: c.id,
      refNo: c.refNo,
      location: getLocationName(c.locationId),
      status: inventoryCountStatusLabels[c.status],
      statusKey: c.status,
      startedAt: c.startedAt,
      itemCount: c.itemCount,
      varianceCount: c.varianceCount,
      shortageValue: stats.shortageValue,
      surplusValue: stats.surplusValue,
      href: `/inventory/${c.id}`,
    };
  });
}
