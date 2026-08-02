import type {
  StockAdjustment,
  StockAdjustmentReason,
  StockAdjustmentStatus,
  StockAdjustmentType,
} from "@/lib/types";

export const stockAdjustmentTypeLabels: Record<StockAdjustmentType, string> = {
  increase: "افزایش",
  decrease: "کاهش",
};

export const stockAdjustmentReasonLabels: Record<
  StockAdjustmentReason,
  string
> = {
  count_shortage: "کسری انبارگردانی",
  count_surplus: "اضافی انبارگردانی",
  damage: "ضایعات",
  lost: "کالای مفقودی",
  wrong_entry: "اصلاح ورود اشتباه",
  other: "سایر",
};

export const stockAdjustmentStatusLabels: Record<
  StockAdjustmentStatus,
  string
> = {
  pending: "در انتظار تأیید",
  completed: "تأیید‌شده",
};

export const stockAdjustments: StockAdjustment[] = [
  {
    id: "sa1",
    refNo: "ADJ-1405-022",
    date: "2026-08-01T15:40:00+03:30",
    locationId: "LOC-VN",
    type: "decrease",
    reason: "count_shortage",
    status: "completed",
    itemCount: 2,
    totalQuantity: 14,
    approximateValue: 406_000,
    createdBy: "مینا صالحی",
    note: "مغایرت شمارش پایان ماه شعبه ونک",
    items: [
      {
        productId: "prd1",
        productName: "خودکار آبی پارسیکار ۰.۷",
        sku: "PEN-PSK-BLU-07",
        quantity: 8,
        unitCost: 18_000,
      },
      {
        productId: "prd5",
        productName: "ماژیک وایت‌برد مشکی",
        sku: "MRK-WB-BLK",
        quantity: 6,
        unitCost: 28_000,
      },
    ],
  },
  {
    id: "sa2",
    refNo: "ADJ-1405-021",
    date: "2026-07-31T11:20:00+03:30",
    locationId: "LOC-WH",
    type: "increase",
    reason: "count_surplus",
    status: "completed",
    itemCount: 1,
    totalQuantity: 12,
    approximateValue: 660_000,
    createdBy: "سارا نوری",
    note: "یافت شدن کارتن اضافی در راهرو انبار",
    items: [
      {
        productId: "prd2",
        productName: "دفتر ۱۰۰ برگ سیمی",
        sku: "NB-100-WIRE",
        quantity: 12,
        unitCost: 55_000,
      },
    ],
  },
  {
    id: "sa3",
    refNo: "ADJ-1405-020",
    date: "2026-07-29T17:05:00+03:30",
    locationId: "LOC-ON",
    type: "decrease",
    reason: "damage",
    status: "completed",
    itemCount: 1,
    totalQuantity: 3,
    approximateValue: 1_860_000,
    createdBy: "الهام فرهادی",
    note: "آسیب در بسته‌بندی ارسال",
    items: [
      {
        productId: "prd6",
        productName: "کوله‌پشتی مدرسه مدل آذر",
        sku: "BAG-SCH-AZR",
        quantity: 3,
        unitCost: 620_000,
      },
    ],
  },
  {
    id: "sa4",
    refNo: "ADJ-1405-019",
    date: "2026-07-28T09:50:00+03:30",
    locationId: "LOC-EK",
    type: "decrease",
    reason: "lost",
    status: "pending",
    itemCount: 1,
    totalQuantity: 5,
    approximateValue: 475_000,
    createdBy: "رضا کاظمی",
    note: "مفقودی در قفسه نمایش — در انتظار تأیید مدیر",
    items: [
      {
        productId: "prd4",
        productName: "مداد مشکی HB استدلر",
        sku: "PNC-STD-HB",
        quantity: 5,
        unitCost: 95_000,
      },
    ],
  },
  {
    id: "sa5",
    refNo: "ADJ-1405-018",
    date: "2026-07-26T13:10:00+03:30",
    locationId: "LOC-SH",
    type: "increase",
    reason: "wrong_entry",
    status: "completed",
    itemCount: 2,
    totalQuantity: 25,
    approximateValue: 1_390_000,
    createdBy: "رضا کاظمی",
    note: "اصلاح ورود اشتباه خرید هفته قبل",
    items: [
      {
        productId: "prd3",
        productName: "کاغذ A4 هشتاد گرم (بسته ۵۰۰)",
        sku: "PPR-A4-80",
        quantity: 5,
        unitCost: 185_000,
      },
      {
        productId: "prd2",
        productName: "دفتر ۱۰۰ برگ سیمی",
        sku: "NB-100-WIRE",
        quantity: 20,
        unitCost: 55_000,
      },
    ],
  },
  {
    id: "sa6",
    refNo: "ADJ-1405-017",
    date: "2026-07-24T16:30:00+03:30",
    locationId: "LOC-VN",
    type: "decrease",
    reason: "damage",
    status: "completed",
    itemCount: 1,
    totalQuantity: 4,
    approximateValue: 740_000,
    createdBy: "مینا صالحی",
    note: "نم‌زدگی بسته کاغذ در انباری شعبه",
    items: [
      {
        productId: "prd3",
        productName: "کاغذ A4 هشتاد گرم (بسته ۵۰۰)",
        sku: "PPR-A4-80",
        quantity: 4,
        unitCost: 185_000,
      },
    ],
  },
];
