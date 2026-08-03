import { sales } from "@/lib/data/sales";

/** RFM سبک برای دمو: خرید اول / تکراری و مشتریان برتر از فاکتورهای موجود. */
export function getTopCustomers(limit = 8) {
  const map = new Map<string, number>();
  for (const sale of sales) {
    map.set(sale.customer, (map.get(sale.customer) ?? 0) + sale.amount);
  }
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, value]) => ({ name, value }));
}

export function getBuyerMixHint(ordersPaid: number) {
  const firstBuyers = Math.round(ordersPaid * 0.32);
  const repeatBuyers = Math.max(0, ordersPaid - firstBuyers);
  return { firstBuyers, repeatBuyers };
}
