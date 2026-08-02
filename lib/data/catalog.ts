import type {
  Brand,
  Category,
  SellingPriceGroup,
  Unit,
  VariationTemplate,
  Warranty,
} from "@/lib/types";

export const categories: Category[] = [
  {
    id: "cat-writing",
    name: "نوشت‌افزار",
    description: "خودکار، مداد، روان‌نویس",
    status: "active",
  },
  {
    id: "cat-paper",
    name: "کاغذ و دفتر",
    description: "دفتر، کاغذ A4، یادداشت",
    status: "active",
  },
  {
    id: "cat-office",
    name: "لوازم اداری",
    description: "منگنه، پانچ، پوشه، چسب",
    status: "active",
  },
  {
    id: "cat-art",
    name: "رنگ و هنر",
    description: "ماژیک، آبرنگ، هایلایتر",
    status: "active",
  },
  {
    id: "cat-bag",
    name: "کوله‌پشتی و جامدادی",
    description: "کیف مدرسه و لوازم جانبی",
    status: "active",
  },
  {
    id: "cat-school",
    name: "ملزومات مدرسه",
    description: "پرگار، خط‌کش، پاک‌کن",
    status: "active",
  },
];

export const brands: Brand[] = [
  { id: "br-psk", name: "پارسیکار", country: "ایران", status: "active" },
  { id: "br-std", name: "استدلر", country: "آلمان", status: "active" },
  { id: "br-fbr", name: "فابر کاستل", country: "آلمان", status: "active" },
  { id: "br-pcs", name: "پیکاسو", country: "ایران", status: "active" },
  { id: "br-north", name: "کاغذ شمال", country: "ایران", status: "active" },
  { id: "br-azr", name: "آذر", country: "ایران", status: "active" },
  { id: "br-arya", name: "آریا", country: "ایران", status: "active" },
  { id: "br-canon", name: "کانن", country: "ژاپن", status: "active" },
];

export const units: Unit[] = [
  {
    id: "u-pcs",
    name: "عدد",
    shortName: "عدد",
    allowDecimal: false,
    status: "active",
  },
  {
    id: "u-pack",
    name: "بسته",
    shortName: "بسته",
    allowDecimal: false,
    status: "active",
  },
  {
    id: "u-dozen",
    name: "دوجین",
    shortName: "دوجین",
    allowDecimal: false,
    status: "active",
  },
  {
    id: "u-carton",
    name: "کارتن",
    shortName: "کارتن",
    allowDecimal: false,
    status: "active",
  },
  {
    id: "u-pack12",
    name: "بسته ۱۲ تایی",
    shortName: "×۱۲",
    allowDecimal: false,
    status: "active",
  },
];

export const variationTemplates: VariationTemplate[] = [
  {
    id: "var-color",
    name: "رنگ",
    values: ["آبی", "مشکی", "قرمز", "سبز", "بنفش"],
    status: "active",
  },
  {
    id: "var-size",
    name: "سایز دفتر",
    values: ["جلد سخت", "سیمی", "۵۰ برگ", "۸۰ برگ", "۱۰۰ برگ"],
    status: "active",
  },
  {
    id: "var-tip",
    name: "نوک خودکار",
    values: ["۰.۵", "۰.۷", "۱.۰"],
    status: "active",
  },
  {
    id: "var-model",
    name: "مدل کوله",
    values: ["مدرسه", "دانشجویی", "اداری"],
    status: "active",
  },
];

export const sellingPriceGroups: SellingPriceGroup[] = [
  {
    id: "pg-retail",
    name: "خرده‌فروشی",
    description: "قیمت فروش شعب حضوری و سایت به مشتری نهایی",
    marginPercent: 35,
    channel: "instore",
    status: "active",
  },
  {
    id: "pg-wholesale",
    name: "عمده",
    description: "قیمت همکاری برای فروشگاه‌ها و پخش",
    marginPercent: 18,
    channel: "wholesale",
    status: "active",
  },
  {
    id: "pg-org",
    name: "سازمانی",
    description: "قرارداد ادارات و شرکت‌ها",
    marginPercent: 22,
    channel: "online",
    status: "active",
  },
  {
    id: "pg-back",
    name: "جشنواره بازگشت به مدرسه",
    description: "کمپین فصلی مهرماه",
    marginPercent: 28,
    channel: "online",
    status: "active",
  },
];

export const warranties: Warranty[] = [
  {
    id: "w-none",
    name: "بدون گارانتی",
    durationMonths: 0,
    description: "کالای مصرفی بدون گارانتی",
    status: "active",
  },
  {
    id: "w-3m",
    name: "۳ ماه تعویض",
    durationMonths: 3,
    description: "تعویض در صورت ایراد ساخت",
    status: "active",
  },
  {
    id: "w-6m",
    name: "۶ ماه گارانتی",
    durationMonths: 6,
    description: "مناسب کوله‌پشتی و ابزار فلزی",
    status: "active",
  },
  {
    id: "w-12m",
    name: "۱۲ ماه گارانتی",
    durationMonths: 12,
    description: "گارانتی کامل برند",
    status: "active",
  },
];

export const categoryMap = Object.fromEntries(
  categories.map((item) => [item.id, item]),
) as Record<string, Category>;

export const brandMap = Object.fromEntries(
  brands.map((item) => [item.id, item]),
) as Record<string, Brand>;

export const unitMap = Object.fromEntries(
  units.map((item) => [item.id, item]),
) as Record<string, Unit>;

export const priceGroupMap = Object.fromEntries(
  sellingPriceGroups.map((item) => [item.id, item]),
) as Record<string, SellingPriceGroup>;

export const warrantyMap = Object.fromEntries(
  warranties.map((item) => [item.id, item]),
) as Record<string, Warranty>;
