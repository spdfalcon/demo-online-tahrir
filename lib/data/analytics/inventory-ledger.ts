import type { LocationId } from "@/lib/types";
import { products } from "@/lib/data/products";

/** Shoniz-style reasons + branch retail reasons */
export type LedgerReason =
  | "sale"
  | "return"
  | "adjustment"
  | "import"
  | "damage"
  | "transfer"
  | "count_shortage"
  | "count_surplus"
  | "lost"
  | "wrong_entry"
  | "pos_sale";

export const ledgerReasonLabels: Record<LedgerReason, string> = {
  sale: "فروش آنلاین",
  return: "مرجوعی",
  adjustment: "تعدیل دستی",
  import: "ورود موجودی",
  damage: "ضایعات",
  transfer: "انتقال بین انبار",
  count_shortage: "کسری انبارگردانی",
  count_surplus: "اضافی انبارگردانی",
  lost: "کالای مفقودی",
  wrong_entry: "اصلاح ورود اشتباه",
  pos_sale: "فروش صندوق",
};

export type InventoryLedgerRow = {
  id: string;
  date: string;
  productId: string;
  productName: string;
  sku: string;
  locationId: LocationId;
  before: number;
  delta: number;
  after: number;
  reason: LedgerReason;
  note?: string;
  user: string;
};

const USERS = ["سارا نوری", "مینا صالحی", "رضا کاظمی", "الهام فرهادی", "سیستم"];

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const REASONS: LedgerReason[] = [
  "sale",
  "pos_sale",
  "return",
  "transfer",
  "adjustment",
  "damage",
  "import",
  "count_shortage",
  "count_surplus",
  "lost",
  "wrong_entry",
];

const LOCS: LocationId[] = ["LOC-WH", "LOC-ON", "LOC-VN", "LOC-EK", "LOC-SH"];

function buildLedger(): InventoryLedgerRow[] {
  const rand = mulberry32(1406);
  const rows: InventoryLedgerRow[] = [];
  let n = 1;

  for (let day = 0; day < 10; day += 1) {
    const d = new Date("2026-08-02T12:00:00");
    d.setDate(d.getDate() - day);
    const iso = d.toISOString().slice(0, 10);
    const perDay = 4 + Math.floor(rand() * 4);

    for (let i = 0; i < perDay; i += 1) {
      const product = products[Math.floor(rand() * products.length)]!;
      const locationId = LOCS[Math.floor(rand() * LOCS.length)]!;
      const reason = REASONS[Math.floor(rand() * REASONS.length)]!;
      const stock = product.stock[locationId] ?? 20;
      let delta = 0;
      if (
        reason === "sale" ||
        reason === "pos_sale" ||
        reason === "damage" ||
        reason === "lost" ||
        reason === "count_shortage" ||
        reason === "transfer"
      ) {
        delta = -(1 + Math.floor(rand() * 12));
      } else if (
        reason === "return" ||
        reason === "import" ||
        reason === "count_surplus"
      ) {
        delta = 1 + Math.floor(rand() * 15);
      } else {
        delta = Math.floor(rand() * 21) - 10;
        if (delta === 0) delta = -3;
      }
      const before = Math.max(0, stock + Math.floor(rand() * 30) - delta);
      const after = Math.max(0, before + delta);

      rows.push({
        id: `led-${n}`,
        date: `${iso}T${String(8 + Math.floor(rand() * 10)).padStart(2, "0")}:${String(Math.floor(rand() * 60)).padStart(2, "0")}:00`,
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        locationId,
        before,
        delta,
        after,
        reason,
        note:
          reason === "transfer"
            ? "حواله بین شعب"
            : reason === "pos_sale"
              ? "فروش صندوق شیفت صبح"
              : undefined,
        user: USERS[Math.floor(rand() * USERS.length)]!,
      });
      n += 1;
    }
  }

  return rows.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export const inventoryLedger: InventoryLedgerRow[] = buildLedger();
