import type { Location } from "@/lib/types";

export const locations: Location[] = [
  {
    id: "LOC-WH",
    name: "انبار مرکزی",
    type: "warehouse",
    city: "تهران",
  },
  {
    id: "LOC-ON",
    name: "فروشگاه آنلاین",
    type: "online",
    city: "سراسری",
  },
  {
    id: "LOC-VN",
    name: "شعبه ونک",
    type: "store",
    city: "تهران",
  },
  {
    id: "LOC-EK",
    name: "شعبه اکباتان",
    type: "store",
    city: "تهران",
  },
  {
    id: "LOC-SH",
    name: "شعبه شریعتی",
    type: "store",
    city: "تهران",
  },
];

export const locationMap = Object.fromEntries(
  locations.map((location) => [location.id, location]),
) as Record<Location["id"], Location>;

export function getLocationName(id: Location["id"]) {
  return locationMap[id]?.name ?? id;
}
