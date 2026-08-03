import { locations } from "@/lib/data/locations";
import { products } from "@/lib/data/products";
import type { LocationId } from "@/lib/types";

/** ماتریس موجودی SKU × لوکیشن از کاتالوگ فعلی. */
export function getStockByLocationMatrix() {
  return products.map((p) => ({
    productId: p.id,
    sku: p.sku,
    name: p.name,
    stock: { ...p.stock } as Record<LocationId, number>,
    total: Object.values(p.stock).reduce((s, n) => s + n, 0),
  }));
}

export function getLocationStockSummary() {
  return locations.map((loc) => {
    let units = 0;
    let value = 0;
    for (const p of products) {
      const qty = p.stock[loc.id] ?? 0;
      units += qty;
      value += qty * p.purchasePrice;
    }
    return { locationId: loc.id, name: loc.name, units, value };
  });
}
