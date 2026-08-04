import type {
  Channel,
  Customer,
  CustomerGroupId,
  LocationId,
  PaymentStatus,
  Product,
  Sale,
  Shipment,
  ShipmentStatus,
  StockByLocation,
} from "@/lib/types";

/**
 * تولیدکنندهٔ دادهٔ دمو — کاملاً قطعی (deterministic).
 * با seed ثابت اجرا می‌شود تا سرور و کلاینت دقیقاً یک خروجی بدهند و
 * هر بار اجرای دمو هم همان اعداد را نشان دهد.
 */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Rng {
  next: () => number;
  int: (min: number, max: number) => number;
  pick: <T>(items: readonly T[]) => T;
  chance: (probability: number) => boolean;
  /** انتخاب وزن‌دار: [[مقدار, وزن], ...] */
  weighted: <T>(pairs: readonly (readonly [T, number])[]) => T;
}

export function makeRng(seed: number): Rng {
  const random = mulberry32(seed);
  const pick = <T,>(items: readonly T[]) =>
    items[Math.floor(random() * items.length)];
  return {
    next: random,
    int: (min, max) => min + Math.floor(random() * (max - min + 1)),
    pick,
    chance: (probability) => random() < probability,
    weighted: (pairs) => {
      const total = pairs.reduce((sum, [, weight]) => sum + weight, 0);
      let roll = random() * total;
      for (const [value, weight] of pairs) {
        roll -= weight;
        if (roll <= 0) return value;
      }
      return pairs[pairs.length - 1][0];
    },
  };
}

/** «امروزِ دمو» = ۲۰۲۶-۰۸-۰۲ */
const DEMO_TODAY_UTC = Date.UTC(2026, 7, 2);
const DAY_MS = 86_400_000;

/**
 * تاریخ n روز قبل از «امروزِ دمو» با ساعت مشخص.
 * حساب روی UTC انجام می‌شود تا خروجی سرور و مرورگر — با هر تایم‌زونی —
 * دقیقاً یکی باشد و روزها یک واحد جابه‌جا نشوند.
 */
function dayBefore(daysAgo: number, hour: number, minute: number) {
  const iso = new Date(DEMO_TODAY_UTC - daysAgo * DAY_MS)
    .toISOString()
    .slice(0, 10);
  return `${iso}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`;
}

/* ------------------------------------------------------------------ */
/* کالاها                                                              */
/* ------------------------------------------------------------------ */

type ProductBlueprint = {
  categoryId: string;
  subCategory: string;
  bases: string[];
  variants: string[];
  unitId: string;
  price: [number, number];
  margin: [number, number];
  minStock: [number, number];
  weight: [number, number];
  tone: Product["imageTone"];
  skuPrefix: string;
};

const blueprints: ProductBlueprint[] = [
  {
    categoryId: "cat-writing",
    subCategory: "خودکار",
    bases: ["خودکار", "روان‌نویس", "مداد نوکی", "خودنویس", "ماژیک وایت‌برد"],
    variants: ["آبی", "مشکی", "قرمز", "سبز", "۰.۵", "۰.۷", "۱.۰"],
    unitId: "u-pcs",
    price: [12_000, 180_000],
    margin: [1.5, 1.9],
    minStock: [40, 120],
    weight: [8, 40],
    tone: "blue",
    skuPrefix: "PEN",
  },
  {
    categoryId: "cat-paper",
    subCategory: "دفتر",
    bases: [
      "دفتر ۵۰ برگ",
      "دفتر ۸۰ برگ",
      "دفتر ۱۰۰ برگ",
      "دفتر نقاشی",
      "کاغذ A4 بسته ۵۰۰",
      "دفترچه یادداشت",
    ],
    variants: ["سیمی", "جلد سخت", "طرح‌دار", "ساده", "کلاسیک"],
    unitId: "u-pcs",
    price: [35_000, 420_000],
    margin: [1.45, 1.75],
    minStock: [60, 200],
    weight: [120, 2_400],
    tone: "amber",
    skuPrefix: "PAP",
  },
  {
    categoryId: "cat-office",
    subCategory: "اداری",
    bases: [
      "منگنه",
      "پانچ",
      "چسب نواری",
      "پوشه کلیربوک",
      "زونکن",
      "گیره کاغذ",
      "برچسب اموال",
    ],
    variants: ["کوچک", "متوسط", "بزرگ", "اداری", "رومیزی"],
    unitId: "u-pcs",
    price: [40_000, 650_000],
    margin: [1.4, 1.8],
    minStock: [20, 80],
    weight: [60, 900],
    tone: "slate",
    skuPrefix: "OFF",
  },
  {
    categoryId: "cat-art",
    subCategory: "هنری",
    bases: [
      "مداد رنگی",
      "آبرنگ",
      "ماژیک رنگی",
      "پاستل روغنی",
      "هایلایتر",
      "بوم نقاشی",
    ],
    variants: ["۶ رنگ", "۱۲ رنگ", "۲۴ رنگ", "۳۶ رنگ", "حرفه‌ای"],
    unitId: "u-pack",
    price: [85_000, 1_450_000],
    margin: [1.5, 1.95],
    minStock: [15, 60],
    weight: [150, 1_200],
    tone: "rose",
    skuPrefix: "ART",
  },
  {
    categoryId: "cat-bag",
    subCategory: "کیف",
    bases: ["کوله‌پشتی", "جامدادی", "کیف اداری", "ساک دستی"],
    variants: ["مدرسه", "دانشجویی", "اداری", "طرح‌دار", "چرخ‌دار"],
    unitId: "u-pcs",
    price: [420_000, 3_800_000],
    margin: [1.45, 1.85],
    minStock: [8, 30],
    weight: [400, 1_800],
    tone: "teal",
    skuPrefix: "BAG",
  },
  {
    categoryId: "cat-school",
    subCategory: "مدرسه",
    bases: [
      "پرگار",
      "خط‌کش",
      "پاک‌کن",
      "تراش",
      "ست هندسه",
      "ماشین حساب",
      "برچسب دفتر",
    ],
    variants: ["ساده", "فلزی", "طرح‌دار", "مهندسی", "بسته‌ای"],
    unitId: "u-pcs",
    price: [15_000, 850_000],
    margin: [1.5, 2.0],
    minStock: [30, 100],
    weight: [20, 350],
    tone: "slate",
    skuPrefix: "SCH",
  },
];

const brandLabels: Record<string, string> = {
  "br-psk": "پارسیکار",
  "br-std": "استدلر",
  "br-fbr": "فابر کاستل",
  "br-pcs": "پیکاسو",
  "br-north": "کاغذ شمال",
  "br-azr": "آذر",
  "br-arya": "آریا",
  "br-canon": "کانن",
};

const brandIds = [
  "br-psk",
  "br-std",
  "br-fbr",
  "br-pcs",
  "br-north",
  "br-azr",
  "br-arya",
  "br-canon",
];

function round(value: number, step: number) {
  return Math.round(value / step) * step;
}

export function generateProducts(count: number, startIndex: number): Product[] {
  const rng = makeRng(20260802);
  const items: Product[] = [];
  const usedNames = new Set<string>();

  let guard = 0;
  while (items.length < count && guard < count * 20) {
    guard += 1;
    const blueprint = rng.pick(blueprints);
    const base = rng.pick(blueprint.bases);
    const variant = rng.pick(blueprint.variants);
    const brandId = rng.pick(brandIds);
    const brandName = brandLabels[brandId];
    const name = `${base} ${brandName} ${variant}`;
    if (usedNames.has(name)) continue;
    usedNames.add(name);

    const index = startIndex + items.length + 1;
    const purchasePrice = round(
      rng.int(blueprint.price[0], blueprint.price[1]),
      1_000,
    );
    const margin =
      blueprint.margin[0] +
      rng.next() * (blueprint.margin[1] - blueprint.margin[0]);
    const sellPrice = round(purchasePrice * margin, 1_000);
    const minStock = rng.int(blueprint.minStock[0], blueprint.minStock[1]);

    // ۱۴٪ کالاها عمداً زیر حد سفارش می‌مانند تا هشدار موجودی و
    // سناریوی «انتقال از انبار مرکزی» در دمو واقعی باشد
    const scarce = rng.chance(0.14);
    const stockFactor = rng.int(1, 5);

    const stock: StockByLocation = scarce
      ? {
          "LOC-WH": rng.int(0, Math.max(1, Math.round(minStock * 0.35))),
          "LOC-ON": rng.int(0, 3),
          "LOC-VN": rng.int(0, 2),
          "LOC-EK": rng.int(0, 2),
          "LOC-SH": rng.int(0, 2),
        }
      : {
          "LOC-WH": Math.round(minStock * stockFactor * rng.int(2, 4)),
          "LOC-ON": Math.round(minStock * stockFactor * 0.6),
          "LOC-VN": Math.round(minStock * stockFactor * 0.35),
          "LOC-EK": Math.round(minStock * stockFactor * 0.3),
          "LOC-SH": Math.round(minStock * stockFactor * 0.25),
        };

    items.push({
      id: `prd-g${index}`,
      productCode: String(index).padStart(7, "0"),
      name,
      sku: `${blueprint.skuPrefix}-${brandId.replace("br-", "").toUpperCase()}-${index}`,
      barcode: `62620010${String(index).padStart(5, "0")}`,
      barcodeType: "EAN13",
      brandId,
      categoryId: blueprint.categoryId,
      subCategory: blueprint.subCategory,
      unitId: blueprint.unitId,
      productType: "single",
      purchasePrice,
      sellPrice,
      consumerPrice: round(sellPrice * 1.08, 1_000),
      wholesalePrice: round(sellPrice * 0.86, 1_000),
      taxPercent: 9,
      priceGroupId: "pg-retail",
      minStock,
      enableStockManagement: true,
      notForSale: false,
      onlineEnabled: rng.chance(0.82),
      weight: rng.int(blueprint.weight[0], blueprint.weight[1]),
      soldUnits: rng.int(40, 1_400),
      transferredUnits: rng.int(0, 220),
      adjustedUnits: rng.int(0, 30),
      stock,
      variationLabel: variant,
      onlineDescription: `${base} ${brandName} — مناسب ${blueprint.subCategory}`,
      description: `${base} برند ${brandName}، مدل ${variant}`,
      status: rng.chance(0.94) ? "active" : "inactive",
      imageTone: blueprint.tone,
    });
  }

  return items;
}

/* ------------------------------------------------------------------ */
/* مشتریان                                                             */
/* ------------------------------------------------------------------ */

const firstNames = [
  "سارا", "علی", "مریم", "رضا", "زهرا", "امیر", "نگین", "حسین", "شیما",
  "محمد", "الهام", "پویا", "نرگس", "کاوه", "لیلا", "بهنام", "فاطمه",
  "میلاد", "سمیرا", "آرش", "پریسا", "مهدی", "نسیم", "سعید", "هدیه",
];

const lastNames = [
  "محمدی", "رضایی", "کریمی", "احمدی", "حسینی", "موسوی", "نوری", "صالحی",
  "کاظمی", "اکبری", "فرهادی", "شریفی", "قاسمی", "جعفری", "یزدانی",
  "مرادی", "سلطانی", "زارعی", "بهرامی", "امینی",
];

const businessNames = [
  "لوازم‌التحریر پارس", "فروشگاه دانش", "نوشت‌افزار مهر", "پخش کاغذ البرز",
  "کتاب‌فروشی اندیشه", "دبستان شهید رجایی", "دبیرستان فرزانگان",
  "شرکت مهندسی آریانا", "آموزشگاه زبان سپهر", "هنرستان نمونه",
  "پخش ملزومات اداری تهران", "مجتمع آموزشی نیکان",
];

const cities = [
  "تهران", "کرج", "اصفهان", "مشهد", "شیراز", "تبریز", "قم", "اهواز", "رشت",
];

const streets = [
  "خیابان ولیعصر", "بلوار کشاورز", "خیابان ملاصدرا", "میدان ونک",
  "خیابان شریعتی", "بلوار اکباتان", "خیابان انقلاب", "خیابان آزادی",
];

export function generateCustomers(
  count: number,
  startIndex: number,
): Customer[] {
  const rng = makeRng(19700101);
  const items: Customer[] = [];

  for (let i = 0; i < count; i += 1) {
    const index = startIndex + i + 1;
    const isBusiness = rng.chance(0.22);
    const groupId = rng.weighted<CustomerGroupId>([
      ["online", 4],
      ["retail", 3],
      ["school", isBusiness ? 3 : 0.2],
      ["wholesale", isBusiness ? 2.5 : 0.2],
      ["org", isBusiness ? 1.5 : 0.1],
    ]);

    const preferredChannel = rng.weighted<Channel>([
      ["online", groupId === "online" ? 6 : 2],
      ["instore", groupId === "retail" ? 5 : 2],
      ["wholesale", groupId === "wholesale" || groupId === "school" ? 5 : 0.3],
    ]);

    const nearest = rng.pick<LocationId>(["LOC-VN", "LOC-EK", "LOC-SH"]);
    const orderCount = rng.int(1, 38);
    const avgOrder = isBusiness ? rng.int(4, 26) * 1_000_000 : rng.int(3, 22) * 100_000;
    const totalPurchase = orderCount * avgOrder;
    const unpaid =
      groupId === "wholesale" || groupId === "school"
        ? rng.chance(0.4)
          ? round(totalPurchase * 0.12, 100_000)
          : 0
        : 0;

    const firstName = rng.pick(firstNames);
    const lastName = rng.pick(lastNames);
    const businessName = rng.pick(businessNames);

    const onlineShare = preferredChannel === "online" ? 0.72 : 0.18;
    const wholesaleShare = preferredChannel === "wholesale" ? 0.7 : 0.05;
    const instoreShare = Math.max(0, 1 - onlineShare - wholesaleShare);

    items.push({
      id: `cst-g${index}`,
      contactCode: `CU${String(index).padStart(4, "0")}`,
      personType: isBusiness ? "business" : "individual",
      name: isBusiness ? businessName : firstName,
      lastName: isBusiness ? undefined : lastName,
      businessName: isBusiness ? businessName : undefined,
      mobile: isBusiness
        ? `021${rng.int(22000000, 88999999)}`
        : `09${rng.int(10, 39)}${rng.int(1000000, 9999999)}`,
      email: isBusiness ? undefined : `user${index}@example.com`,
      taxCode: isBusiness ? String(rng.int(14000000000, 14999999999)) : undefined,
      groupId,
      preferredChannel,
      registeredLocationId: preferredChannel === "online" ? "LOC-ON" : nearest,
      nearestLocationId: nearest,
      city: rng.pick(cities),
      address: `${rng.pick(cities)}، ${rng.pick(streets)}، پلاک ${rng.int(1, 240)}`,
      totalPurchase,
      balance: unpaid,
      unpaidSalesTotal: unpaid,
      creditLimit: isBusiness ? round(avgOrder * 3, 1_000_000) : undefined,
      payTermType: isBusiness ? "month" : undefined,
      payTermPeriod: isBusiness ? rng.int(1, 3) : undefined,
      orderCount,
      status: rng.chance(0.93) ? "active" : "inactive",
      assignedTo: rng.pick(["الهام فرهادی", "پویا اکبری", "مینا صالحی"]),
      channelBreakdown: {
        online: Math.round(totalPurchase * onlineShare),
        instore: Math.round(totalPurchase * instoreShare),
        wholesale: Math.round(totalPurchase * wholesaleShare),
      },
      createdAt: dayBefore(rng.int(30, 700), rng.int(8, 20), rng.int(0, 59)),
      source: rng.pick(["سایت", "مراجعه حضوری", "معرفی", "کمپین اینستاگرام"]),
      lifecycle: rng.pick(["جدید", "فعال", "وفادار", "در معرض ریزش"]),
    });
  }

  return items;
}

/* ------------------------------------------------------------------ */
/* فروش‌ها                                                             */
/* ------------------------------------------------------------------ */

const walkInNames = [
  "مشتری حضوری",
  "مشتری متفرقه",
  "خرید نقدی صندوق",
];

/**
 * تعداد فاکتور هر روز از پیش مشخص است (نه تصادفی) تا مقایسهٔ
 * «امروز نسبت به دیروز» در داشبورد عدد منطقی بدهد و روزها خالی نمانند.
 */
function buildDayPlan(): number[] {
  const days: number[] = [];
  const push = (day: number, times: number) => {
    for (let i = 0; i < times; i += 1) days.push(day);
  };
  push(0, 12); // امروز — با فاکتورهای دست‌چین جمعاً حدود ۲۳ فاکتور
  for (let day = 1; day <= 6; day += 1) push(day, 12); // هفتهٔ جاری
  for (let day = 7; day <= 31; day += 1) push(day, 5); // بقیهٔ ماه جاری
  // دورهٔ قبل با چگالی مشابه پر می‌شود تا مقایسهٔ «نسبت به دورهٔ قبل» منطقی باشد
  for (let day = 32; day <= 64; day += 1) push(day, 5);
  for (let day = 65; day <= 95; day += 1) push(day, 2); // تاریخچهٔ دورتر
  return days;
}

export function generateSales(
  products: Product[],
  customers: Customer[],
  count: number,
): Sale[] {
  const rng = makeRng(88112233);
  const sellable = products.filter((product) => product.status === "active");
  const rows: Sale[] = [];
  const dayPlan = buildDayPlan();

  for (let i = 0; i < count; i += 1) {
    const daysAgo = dayPlan[i % dayPlan.length];

    const channel = rng.weighted<Channel>([
      ["online", 44],
      ["instore", 42],
      ["wholesale", 14],
    ]);

    const locationId: LocationId =
      channel === "online"
        ? "LOC-ON"
        : channel === "wholesale"
          ? rng.pick<LocationId>(["LOC-ON", "LOC-WH"])
          : rng.pick<LocationId>(["LOC-VN", "LOC-EK", "LOC-SH"]);

    const lineCount = channel === "wholesale" ? rng.int(3, 8) : rng.int(1, 6);

    let amount = 0;
    let cost = 0;
    let itemCount = 0;

    for (let line = 0; line < lineCount; line += 1) {
      const product = rng.pick(sellable);
      const quantity = channel === "wholesale" ? rng.int(6, 45) : rng.int(1, 4);
      const unitPrice =
        channel === "wholesale"
          ? (product.wholesalePrice ?? product.sellPrice)
          : product.sellPrice;
      amount += quantity * unitPrice;
      cost += quantity * product.purchasePrice;
      itemCount += quantity;
    }

    const paymentStatus = rng.weighted<PaymentStatus>([
      ["paid", channel === "wholesale" ? 4 : 22],
      ["partial", channel === "wholesale" ? 3 : 1],
      ["credit", channel === "wholesale" ? 4 : 0.4],
      ["pending", 1],
    ]);

    const customerPool = customers.filter(
      (customer) =>
        customer.preferredChannel === channel ||
        (channel === "instore" && customer.groupId === "retail"),
    );
    const customerName =
      channel === "instore" && rng.chance(0.45)
        ? rng.pick(walkInNames)
        : (() => {
            const pool = customerPool.length ? customerPool : customers;
            const customer = rng.pick(pool);
            return customer.businessName ?? `${customer.name} ${customer.lastName ?? ""}`.trim();
          })();

    // مرحله سفارش با سن سفارش جلو می‌رود تا تابلوی عملیات همه مراحل را پر داشته باشد
    const shipmentStatus: ShipmentStatus | undefined =
      channel === "online"
        ? daysAgo === 0
          ? rng.pick<ShipmentStatus>(["queued", "queued", "preparing", "picking"])
          : daysAgo === 1
            ? rng.pick<ShipmentStatus>(["picking", "packed", "shipped"])
            : daysAgo < 4
              ? rng.pick<ShipmentStatus>(["packed", "shipped", "shipped"])
              : rng.chance(0.04)
                ? "returned"
                : "delivered"
        : undefined;

    const prefix =
      channel === "online" ? "ON" : channel === "wholesale" ? "WS" : "PS";

    rows.push({
      id: `sale-g${i + 1}`,
      invoiceNo: `${prefix}-1405-${20000 + i}`,
      date: dayBefore(daysAgo, rng.int(9, 21), rng.int(0, 59)),
      customer: customerName,
      channel,
      locationId,
      amount: round(amount, 1_000),
      cost: round(cost, 1_000),
      paymentStatus,
      itemCount,
      ...(shipmentStatus ? { shipmentStatus } : {}),
    });
  }

  return rows.sort((a, b) => (a.date < b.date ? 1 : -1));
}

/* ------------------------------------------------------------------ */
/* محموله‌ها                                                            */
/* ------------------------------------------------------------------ */

/**
 * برای هر فاکتور آنلاین یک محموله می‌سازد تا تابلوی عملیات سفارش
 * دقیقاً همان چیزی را نشان دهد که در لیست فروش‌ها هست.
 */
export function generateShipments(sales: Sale[]): Shipment[] {
  const rng = makeRng(556677);
  return sales
    .filter((sale) => sale.channel === "online" && sale.shipmentStatus)
    .map((sale, index) => {
      const status = sale.shipmentStatus!;
      const carrier = rng.weighted([
        ["post" as const, 5],
        ["courier" as const, 4],
        ["branch_pickup" as const, 1.5],
      ]);
      return {
        id: `shp-g${index + 1}`,
        orderNo: `ORD-${/(\d+)$/.exec(sale.invoiceNo)?.[1] ?? index}`,
        saleInvoiceNo: sale.invoiceNo,
        date: sale.date,
        customer: sale.customer,
        fulfillmentLocationId: sale.locationId,
        carrier,
        trackingCode:
          status === "shipped" || status === "delivered"
            ? `TR${rng.int(100_000_000, 999_999_999)}`
            : undefined,
        status,
        amount: sale.amount,
        city: rng.pick(cities),
      } satisfies Shipment;
    });
}
