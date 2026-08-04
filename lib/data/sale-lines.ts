import { makeRng } from "@/lib/data/generator";
import type { Product, Sale } from "@/lib/types";

export interface SaleLine {
  productId: string;
  name: string;
  sku: string;
  barcode: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  /** قفسه انبار برای برگه پیکینگ */
  shelf: string;
}

function hash(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const shelfRows = ["A", "B", "C", "D", "E"];

/**
 * فاکتورهای دمو فقط جمع کل دارند، نه سطر.
 * این تابع از روی شناسهٔ فاکتور، سطرهای قطعی و تکرارپذیر می‌سازد تا
 * صفحهٔ فاکتور، برگهٔ پیکینگ و مرجوعی همگی یک چیز نشان دهند.
 */
export function getSaleLines(sale: Sale, products: Product[]): SaleLine[] {
  const pool = products.filter(
    (product) => product.status === "active" && !product.notForSale,
  );
  if (pool.length === 0) return [];

  const rng = makeRng(hash(sale.id));
  const targetItems = sale.itemCount ?? rng.int(2, 6);
  const lineCount = Math.max(
    1,
    Math.min(
      sale.channel === "wholesale" ? rng.int(3, 7) : rng.int(1, 5),
      targetItems,
    ),
  );

  const picked: Product[] = [];
  while (picked.length < lineCount) {
    const candidate = rng.pick(pool);
    if (!picked.some((item) => item.id === candidate.id)) picked.push(candidate);
  }

  // تقسیم تعداد کل بین سطرها
  const quantities: number[] = new Array(lineCount).fill(1);
  let remaining = Math.max(0, targetItems - lineCount);
  let cursor = 0;
  while (remaining > 0) {
    const take = Math.min(remaining, rng.int(1, Math.ceil(targetItems / lineCount)));
    quantities[cursor % lineCount] += take;
    remaining -= take;
    cursor += 1;
  }

  const basePrice = (product: Product) =>
    sale.channel === "wholesale"
      ? (product.wholesalePrice ?? product.sellPrice)
      : product.sellPrice;

  const rawTotal = picked.reduce(
    (sum, product, index) => sum + quantities[index] * basePrice(product),
    0,
  );
  // قیمت‌ها را طوری مقیاس می‌کنیم که جمع سطرها دقیقاً برابر مبلغ فاکتور شود
  const factor = rawTotal > 0 ? sale.amount / rawTotal : 1;

  const lines = picked.map((product, index) => {
    const quantity = quantities[index];
    const unitPrice = Math.max(
      1_000,
      Math.round((basePrice(product) * factor) / 1_000) * 1_000,
    );
    return {
      productId: product.id,
      name: product.name,
      sku: product.sku,
      barcode: product.barcode,
      quantity,
      unitPrice,
      lineTotal: quantity * unitPrice,
      shelf: `${shelfRows[hash(product.id) % shelfRows.length]}${(hash(product.sku) % 24) + 1}`,
    } satisfies SaleLine;
  });

  // اختلاف گِردکردن روی سطر آخر جبران می‌شود تا جمع با فاکتور بخواند
  const sum = lines.reduce((total, line) => total + line.lineTotal, 0);
  const diff = sale.amount - sum;
  if (lines.length > 0 && diff !== 0) {
    const last = lines[lines.length - 1];
    last.lineTotal = Math.max(0, last.lineTotal + diff);
    last.unitPrice = Math.round(last.lineTotal / last.quantity);
  }

  return lines;
}
