import type { InventoryCount, InventoryCountStatus } from "@/lib/types";

export const inventoryCountStatusLabels: Record<InventoryCountStatus, string> =
  {
    draft: "پیش‌نویس",
    counting: "در حال شمارش",
    review: "بازبینی مغایرت",
    approved: "تأیید نهایی",
    cancelled: "لغو",
  };

export function getLineVariance(systemQty: number, countedQty: number) {
  return countedQty - systemQty;
}

export function getCountStats(count: InventoryCount) {
  let shortageQty = 0;
  let surplusQty = 0;
  let shortageValue = 0;
  let surplusValue = 0;
  let varianceLines = 0;

  for (const line of count.lines) {
    const variance = getLineVariance(line.systemQty, line.countedQty);
    if (variance === 0) continue;
    varianceLines += 1;
    if (variance < 0) {
      shortageQty += Math.abs(variance);
      shortageValue += Math.abs(variance) * line.unitCost;
    } else {
      surplusQty += variance;
      surplusValue += variance * line.unitCost;
    }
  }

  return {
    varianceLines,
    shortageQty,
    surplusQty,
    shortageValue,
    surplusValue,
    netValue: surplusValue - shortageValue,
  };
}

export const inventoryCounts: InventoryCount[] = [
  {
    id: "ic1",
    refNo: "IC-1405-012",
    locationId: "LOC-VN",
    status: "review",
    startedAt: "2026-08-01T09:00:00+03:30",
    createdBy: "مینا صالحی",
    note: "انبارگردانی ماهانه شعبه ونک",
    itemCount: 4,
    varianceCount: 3,
    lines: [
      {
        productId: "prd1",
        productName: "خودکار آبی پارسیکار ۰.۷",
        sku: "PEN-PSK-BLU-07",
        systemQty: 18,
        countedQty: 14,
        unitCost: 18_000,
      },
      {
        productId: "prd2",
        productName: "دفتر ۱۰۰ برگ سیمی",
        sku: "NB-100-WIRE",
        systemQty: 80,
        countedQty: 80,
        unitCost: 55_000,
      },
      {
        productId: "prd5",
        productName: "ماژیک وایت‌برد مشکی",
        sku: "MRK-WB-BLK",
        systemQty: 9,
        countedQty: 7,
        unitCost: 28_000,
      },
      {
        productId: "prd3",
        productName: "کاغذ A4 هشتاد گرم (بسته ۵۰۰)",
        sku: "PPR-A4-80",
        systemQty: 12,
        countedQty: 11,
        unitCost: 185_000,
      },
    ],
  },
  {
    id: "ic2",
    refNo: "IC-1405-011",
    locationId: "LOC-WH",
    status: "counting",
    startedAt: "2026-08-02T08:30:00+03:30",
    createdBy: "حسین مرادی",
    note: "شمارش راهرو نوشت‌افزار انبار مرکزی",
    itemCount: 4,
    varianceCount: 1,
    lines: [
      {
        productId: "prd1",
        productName: "خودکار آبی پارسیکار ۰.۷",
        sku: "PEN-PSK-BLU-07",
        systemQty: 420,
        countedQty: 418,
        unitCost: 18_000,
      },
      {
        productId: "prd2",
        productName: "دفتر ۱۰۰ برگ سیمی",
        sku: "NB-100-WIRE",
        systemQty: 260,
        countedQty: 260,
        unitCost: 55_000,
      },
      {
        productId: "prd4",
        productName: "مداد مشکی HB استدلر",
        sku: "PNC-STD-HB",
        systemQty: 150,
        countedQty: 150,
        unitCost: 95_000,
      },
      {
        productId: "prd6",
        productName: "کوله‌پشتی مدرسه مدل آذر",
        sku: "BAG-SCH-AZR",
        systemQty: 40,
        countedQty: 40,
        unitCost: 620_000,
      },
    ],
  },
  {
    id: "ic3",
    refNo: "IC-1405-010",
    locationId: "LOC-ON",
    status: "approved",
    startedAt: "2026-07-28T10:00:00+03:30",
    completedAt: "2026-07-29T16:20:00+03:30",
    createdBy: "الهام فرهادی",
    reviewedBy: "سارا نوری",
    note: "تأیید و تولید تعدیل پیشنهادی انجام شد",
    itemCount: 3,
    varianceCount: 2,
    lines: [
      {
        productId: "prd6",
        productName: "کوله‌پشتی مدرسه مدل آذر",
        sku: "BAG-SCH-AZR",
        systemQty: 5,
        countedQty: 4,
        unitCost: 620_000,
      },
      {
        productId: "prd2",
        productName: "دفتر ۱۰۰ برگ سیمی",
        sku: "NB-100-WIRE",
        systemQty: 42,
        countedQty: 45,
        unitCost: 55_000,
      },
      {
        productId: "prd1",
        productName: "خودکار آبی پارسیکار ۰.۷",
        sku: "PEN-PSK-BLU-07",
        systemQty: 95,
        countedQty: 95,
        unitCost: 18_000,
      },
    ],
  },
  {
    id: "ic4",
    refNo: "IC-1405-009",
    locationId: "LOC-EK",
    status: "draft",
    startedAt: "2026-08-02T11:00:00+03:30",
    createdBy: "مهدی نوروزی",
    note: "دوره جدید — هنوز شمارش شروع نشده",
    itemCount: 3,
    varianceCount: 0,
    lines: [
      {
        productId: "prd1",
        productName: "خودکار آبی پارسیکار ۰.۷",
        sku: "PEN-PSK-BLU-07",
        systemQty: 64,
        countedQty: 64,
        unitCost: 18_000,
      },
      {
        productId: "prd3",
        productName: "کاغذ A4 هشتاد گرم (بسته ۵۰۰)",
        sku: "PPR-A4-80",
        systemQty: 7,
        countedQty: 7,
        unitCost: 185_000,
      },
      {
        productId: "prd4",
        productName: "مداد مشکی HB استدلر",
        sku: "PNC-STD-HB",
        systemQty: 28,
        countedQty: 28,
        unitCost: 95_000,
      },
    ],
  },
  {
    id: "ic5",
    refNo: "IC-1405-008",
    locationId: "LOC-SH",
    status: "approved",
    startedAt: "2026-07-20T09:30:00+03:30",
    completedAt: "2026-07-21T14:00:00+03:30",
    createdBy: "شیدا کریمی",
    reviewedBy: "سارا نوری",
    itemCount: 3,
    varianceCount: 1,
    lines: [
      {
        productId: "prd2",
        productName: "دفتر ۱۰۰ برگ سیمی",
        sku: "NB-100-WIRE",
        systemQty: 70,
        countedQty: 68,
        unitCost: 55_000,
      },
      {
        productId: "prd5",
        productName: "ماژیک وایت‌برد مشکی",
        sku: "MRK-WB-BLK",
        systemQty: 18,
        countedQty: 18,
        unitCost: 28_000,
      },
      {
        productId: "prd1",
        productName: "خودکار آبی پارسیکار ۰.۷",
        sku: "PEN-PSK-BLU-07",
        systemQty: 40,
        countedQty: 40,
        unitCost: 18_000,
      },
    ],
  },
  {
    id: "ic6",
    refNo: "IC-1405-007",
    locationId: "LOC-VN",
    status: "cancelled",
    startedAt: "2026-07-10T08:00:00+03:30",
    completedAt: "2026-07-10T12:00:00+03:30",
    createdBy: "آرمان جلالی",
    note: "لغو به‌دلیل تداخل با انتقال موجودی",
    itemCount: 2,
    varianceCount: 0,
    lines: [
      {
        productId: "prd1",
        productName: "خودکار آبی پارسیکار ۰.۷",
        sku: "PEN-PSK-BLU-07",
        systemQty: 20,
        countedQty: 20,
        unitCost: 18_000,
      },
      {
        productId: "prd2",
        productName: "دفتر ۱۰۰ برگ سیمی",
        sku: "NB-100-WIRE",
        systemQty: 75,
        countedQty: 75,
        unitCost: 55_000,
      },
    ],
  },
];

export function getInventoryCount(id: string) {
  return inventoryCounts.find((count) => count.id === id);
}
