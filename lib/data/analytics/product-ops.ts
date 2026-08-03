import { products } from "@/lib/data/products";
import { brandMap, categoryMap } from "@/lib/data/catalog";

export type ReviewStatus = "pending" | "approved" | "rejected";

export type ProductReview = {
  id: string;
  productId: string;
  productName: string;
  user: string;
  rating: number;
  body: string;
  status: ReviewStatus;
  createdAt: string;
};

export type ProductQuestion = {
  id: string;
  productId: string;
  productName: string;
  user: string;
  question: string;
  answer?: string;
  status: "open" | "answered";
  createdAt: string;
};

export type SearchLogRow = {
  id: string;
  term: string;
  productId?: string;
  productName?: string;
  user: string;
  createdAt: string;
  resultsCount: number;
};

export type ProductTag = {
  id: string;
  name: string;
  slug: string;
  productCount: number;
  status: "active" | "inactive";
};

export type CatalogProperty = {
  id: string;
  name: string;
  type: "text" | "select" | "color" | "number";
  values: string;
  usedOnVariants: boolean;
  status: "active" | "inactive";
};

export type TaxClass = {
  id: string;
  name: string;
  rate: number;
  status: "active" | "inactive";
};

export type ShippingClass = {
  id: string;
  name: string;
  cost: number;
  status: "active" | "inactive";
};

export type VariantRow = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  attributes: string;
  price: number;
  discount: number;
  finalPrice: number;
  stock: number;
  active: boolean;
};

const REVIEW_BODIES = [
  "کیفیت نوشتن عالی بود، برای مدرسه خریدم.",
  "بسته‌بندی خوب بود ولی ارسال کمی دیر رسید.",
  "نسبت به قیمت ارزش خرید دارد.",
  "رنگ با عکس سایت کمی فرق داشت.",
  "برای خرید عمده مناسب است.",
  "پیشنهاد می‌کنم، موجودی شعب هم کامل بود.",
];

export const productReviews: ProductReview[] = products
  .slice(0, 16)
  .flatMap((p, i) => {
    const rows: ProductReview[] = [
      {
        id: `rv-${p.id}-1`,
        productId: p.id,
        productName: p.name,
        user: ["سارا محمدی", "پویا رضایی", "نازنین احمدی", "رضا کریمی"][i % 4]!,
        rating: 3 + (i % 3),
        body: REVIEW_BODIES[i % REVIEW_BODIES.length]!,
        status: i % 5 === 0 ? "pending" : i % 7 === 0 ? "rejected" : "approved",
        createdAt: `2026-07-${String(10 + (i % 20)).padStart(2, "0")}T14:20:00`,
      },
    ];
    if (i % 3 === 0) {
      rows.push({
        id: `rv-${p.id}-2`,
        productId: p.id,
        productName: p.name,
        user: "مینا صالحی",
        rating: 5,
        body: "خرید حضوری از شعبه ونک، سریع و بی‌نقص.",
        status: "approved",
        createdAt: `2026-08-0${1 + (i % 2)}T09:10:00`,
      });
    }
    return rows;
  });

export const productQuestions: ProductQuestion[] = products.slice(0, 12).map((p, i) => ({
  id: `q-${p.id}`,
  productId: p.id,
  productName: p.name,
  user: ["کاربر مهمان", "الهام فرهادی", "مهدی نوری", "دفتر فنی آذر"][i % 4]!,
  question: [
    "آیا برای تخته وایت‌برد مناسب است؟",
    "موجودی شعبه اکباتان چقدر است؟",
    "ارسال به شهرستان دارید؟",
    "تخفیف عمده از چند عدد شروع می‌شود؟",
    "گارانتی تعویض دارد؟",
  ][i % 5]!,
  answer:
    i % 3 === 0
      ? undefined
      : "بله، از طریق سایت و شعب قابل سفارش است. جزئیات در صفحه کالا آمده.",
  status: i % 3 === 0 ? "open" : "answered",
  createdAt: `2026-07-${String(15 + (i % 15)).padStart(2, "0")}T11:00:00`,
}));

export const productSearchLogs: SearchLogRow[] = [
  "خودکار آبی",
  "دفتر سیمی",
  "کاغذ A4",
  "کوله مدرسه",
  "ماژیک مشکی",
  "مداد رنگی ۲۴",
  "جامدادی پارچه‌ای",
  "هایلایتر",
  "منگنه فلزی",
  "پوشه دکمه دار",
  "پارسیکار ۰.۷",
  "فابر کاستل",
  "کاغذ گلاسه",
  "چسب ماتیکی",
  "خط‌کش ۳۰",
  "پرگار فلزی",
  "پاک‌کن سفید",
  "ماژیک وایت‌برد",
].map((term, i) => {
  const product = products[i % products.length]!;
  const hit = i % 4 !== 0;
  return {
    id: `sl-${i + 1}`,
    term,
    productId: hit ? product.id : undefined,
    productName: hit ? product.name : undefined,
    user: i % 3 === 0 ? "مهمان" : ["سارا محمدی", "پویا رضایی", "رضا کریمی"][i % 3]!,
    createdAt: `2026-08-0${1 + (i % 2)}T${String(8 + (i % 10)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}:00`,
    resultsCount: hit ? 3 + (i % 12) : 0,
  };
});

export const productTags: ProductTag[] = [
  { id: "tg-school", name: "مدرسه", slug: "school", productCount: 14, status: "active" },
  { id: "tg-office", name: "اداری", slug: "office", productCount: 9, status: "active" },
  { id: "tg-art", name: "هنری", slug: "art", productCount: 6, status: "active" },
  { id: "tg-best", name: "پرفروش", slug: "bestseller", productCount: 8, status: "active" },
  { id: "tg-new", name: "جدید", slug: "new", productCount: 5, status: "active" },
  { id: "tg-fest", name: "جشنواره مهر", slug: "mehr-fest", productCount: 11, status: "active" },
  { id: "tg-old", name: "آرشیو", slug: "archive", productCount: 2, status: "inactive" },
];

export const catalogProperties: CatalogProperty[] = [
  {
    id: "prop-color",
    name: "رنگ",
    type: "color",
    values: "آبی، مشکی، قرمز، سبز",
    usedOnVariants: true,
    status: "active",
  },
  {
    id: "prop-tip",
    name: "نوک خودکار",
    type: "select",
    values: "۰.۵، ۰.۷، ۱.۰",
    usedOnVariants: true,
    status: "active",
  },
  {
    id: "prop-pages",
    name: "تعداد برگ",
    type: "select",
    values: "۵۰، ۸۰، ۱۰۰",
    usedOnVariants: true,
    status: "active",
  },
  {
    id: "prop-size",
    name: "سایز",
    type: "text",
    values: "A4، A5، جیبی",
    usedOnVariants: false,
    status: "active",
  },
  {
    id: "prop-weight",
    name: "گرم کاغذ",
    type: "number",
    values: "۷۰، ۸۰",
    usedOnVariants: false,
    status: "active",
  },
];

export const taxClasses: TaxClass[] = [
  { id: "tax-std", name: "مالیات استاندارد", rate: 9, status: "active" },
  { id: "tax-ex", name: "معاف", rate: 0, status: "active" },
  { id: "tax-edu", name: "تخفیف آموزشی", rate: 4, status: "active" },
];

export const shippingClasses: ShippingClass[] = [
  { id: "ship-std", name: "ارسال عادی", cost: 45_000, status: "active" },
  { id: "ship-exp", name: "پیشتاز", cost: 85_000, status: "active" },
  { id: "ship-heavy", name: "محموله سنگین", cost: 120_000, status: "active" },
  { id: "ship-pickup", name: "تحویل در شعبه", cost: 0, status: "active" },
];

export const variantRows: VariantRow[] = products
  .filter((p) => p.variationLabel)
  .flatMap((p, i) => {
    const attrs = p.variationLabel!.split(" / ");
    const base: VariantRow = {
      id: `var-${p.id}-a`,
      productId: p.id,
      productName: p.name,
      sku: `${p.sku}-A`,
      attributes: p.variationLabel!,
      price: p.sellPrice,
      discount: i % 2 === 0 ? Math.round(p.sellPrice * 0.08) : 0,
      finalPrice:
        i % 2 === 0 ? p.sellPrice - Math.round(p.sellPrice * 0.08) : p.sellPrice,
      stock: p.stock["LOC-ON"] + p.stock["LOC-VN"],
      active: p.status === "active",
    };
    if (attrs.length < 2) return [base];
    return [
      base,
      {
        ...base,
        id: `var-${p.id}-b`,
        sku: `${p.sku}-B`,
        attributes: attrs.map((a, idx) => (idx === 0 ? `${a} تیره` : a)).join(" / "),
        price: p.sellPrice + 5_000,
        discount: 0,
        finalPrice: p.sellPrice + 5_000,
        stock: Math.max(0, p.stock["LOC-EK"] + p.stock["LOC-SH"] - 2),
      },
    ];
  });

export function productOpsMeta(productId: string) {
  const p = products.find((x) => x.id === productId);
  if (!p) return { brand: "—", category: "—" };
  return {
    brand: brandMap[p.brandId]?.name ?? p.brandId,
    category: categoryMap[p.categoryId]?.name ?? p.categoryId,
  };
}

export const reviewStatusLabels: Record<ReviewStatus, string> = {
  pending: "در انتظار",
  approved: "تاییدشده",
  rejected: "ردشده",
};
