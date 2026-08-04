import type { LocationId } from "@/lib/types";

export type SiteBanner = {
  id: string;
  title: string;
  kind: "slider" | "banner" | "campaign";
  placement: string;
  active: boolean;
  sortOrder: number;
  clicks: number;
  impressions: number;
  startsAt: string;
  endsAt: string;
};

export type NewsletterRow = {
  id: string;
  email: string;
  source: "footer" | "checkout" | "popup";
  status: "active" | "unsubscribed";
  subscribedAt: string;
};

export type StockAlert = {
  id: string;
  productName: string;
  sku: string;
  locationId: LocationId;
  qty: number;
  threshold: number;
  createdAt: string;
};

export type FaqItem = {
  id: string;
  question: string;
  category: string;
  published: boolean;
  views: number;
};

export type ContactMessage = {
  id: string;
  name: string;
  mobile: string;
  subject: string;
  status: "new" | "answered" | "archived";
  createdAt: string;
};

export type SystemLogRow = {
  id: string;
  at: string;
  actor: string;
  action: string;
  source: "admin" | "api" | "system" | "branch";
  entity: string;
  detail: string;
};

/** Online storefront content — type A */
export const siteBanners: SiteBanner[] = [
  {
    id: "bn1",
    title: "جشنواره بازگشت به مدرسه",
    kind: "slider",
    placement: "خانه — اسلایدر اصلی",
    active: true,
    sortOrder: 1,
    clicks: 1840,
    impressions: 42_500,
    startsAt: "2026-07-20",
    endsAt: "2026-09-10",
  },
  {
    id: "bn2",
    title: "ارسال رایگان بالای ۵۰۰ هزار",
    kind: "banner",
    placement: "بالای هدر",
    active: true,
    sortOrder: 2,
    clicks: 920,
    impressions: 38_200,
    startsAt: "2026-07-01",
    endsAt: "2026-08-31",
  },
  {
    id: "bn3",
    title: "کمپین نوشت‌افزار پارسیکار",
    kind: "campaign",
    placement: "صفحه دسته‌بندی",
    active: true,
    sortOrder: 3,
    clicks: 640,
    impressions: 12_800,
    startsAt: "2026-07-15",
    endsAt: "2026-08-15",
  },
  {
    id: "bn4",
    title: "اسلاید نوروز (آرشیو)",
    kind: "slider",
    placement: "خانه — اسلایدر اصلی",
    active: false,
    sortOrder: 4,
    clicks: 5100,
    impressions: 98_000,
    startsAt: "2026-03-01",
    endsAt: "2026-04-05",
  },
  {
    id: "bn5",
    title: "اپ موبایل — بنر کناری",
    kind: "banner",
    placement: "سایدبار فروشگاه",
    active: true,
    sortOrder: 5,
    clicks: 310,
    impressions: 9_400,
    startsAt: "2026-06-01",
    endsAt: "2026-12-31",
  },
];

export const newsletterSubscribers: NewsletterRow[] = [
  {
    id: "ns1",
    email: "sara.m@example.com",
    source: "footer",
    status: "active",
    subscribedAt: "2026-07-12T10:00:00",
  },
  {
    id: "ns2",
    email: "pouya@example.com",
    source: "checkout",
    status: "active",
    subscribedAt: "2026-07-28T14:20:00",
  },
  {
    id: "ns3",
    email: "office@parsadmin.ir",
    source: "popup",
    status: "active",
    subscribedAt: "2026-08-01T09:15:00",
  },
  {
    id: "ns4",
    email: "old.user@example.com",
    source: "footer",
    status: "unsubscribed",
    subscribedAt: "2026-05-10T11:00:00",
  },
  {
    id: "ns5",
    email: "elham@example.com",
    source: "checkout",
    status: "active",
    subscribedAt: "2026-07-22T16:40:00",
  },
];

export const stockAlerts: StockAlert[] = [
  {
    id: "sa1",
    productName: "خودکار آبی پارسیکار ۰.۷",
    sku: "PEN-PSK-BLU-07",
    locationId: "LOC-VN",
    qty: 8,
    threshold: 20,
    createdAt: "2026-08-02T08:00:00",
  },
  {
    id: "sa2",
    productName: "دفتر ۱۰۰ برگ سیمی",
    sku: "NB-100-SP",
    locationId: "LOC-EK",
    qty: 5,
    threshold: 15,
    createdAt: "2026-08-02T07:30:00",
  },
  {
    id: "sa3",
    productName: "کاغذ A4 هشتاد گرم",
    sku: "PAP-A4-80",
    locationId: "LOC-ON",
    qty: 12,
    threshold: 30,
    createdAt: "2026-08-01T18:00:00",
  },
  {
    id: "sa4",
    productName: "کوله‌پشتی مدرسه",
    sku: "BAG-SCH-01",
    locationId: "LOC-SH",
    qty: 3,
    threshold: 10,
    createdAt: "2026-08-01T12:00:00",
  },
  {
    id: "sa5",
    productName: "ماژیک وایت‌برد",
    sku: "MRK-WB-01",
    locationId: "LOC-VN",
    qty: 6,
    threshold: 15,
    createdAt: "2026-07-31T09:00:00",
  },
  {
    id: "sa6",
    productName: "جامدادی پارچه‌ای",
    sku: "CASE-FAB-01",
    locationId: "LOC-EK",
    qty: 4,
    threshold: 12,
    createdAt: "2026-07-30T15:20:00",
  },
];

export const faqItems: FaqItem[] = [
  {
    id: "faq1",
    question: "هزینه ارسال چقدر است؟",
    category: "ارسال",
    published: true,
    views: 1240,
  },
  {
    id: "faq2",
    question: "چطور سفارش را پیگیری کنم؟",
    category: "سفارش",
    published: true,
    views: 980,
  },
  {
    id: "faq3",
    question: "شرایط مرجوعی چیست؟",
    category: "مرجوعی",
    published: true,
    views: 760,
  },
  {
    id: "faq4",
    question: "ساعات کاری شعب حضوری؟",
    category: "شعب",
    published: true,
    views: 540,
  },
  {
    id: "faq5",
    question: "پیش‌نویس FAQ پرداخت اقساطی",
    category: "پرداخت",
    published: false,
    views: 12,
  },
];

export const contactMessages: ContactMessage[] = [
  {
    id: "cm1",
    name: "سارا محمدی",
    mobile: "09121234567",
    subject: "سؤال درباره ارسال به کرج",
    status: "new",
    createdAt: "2026-08-02T10:20:00",
  },
  {
    id: "cm2",
    name: "رضا کریمی",
    mobile: "09351239876",
    subject: "موجودی شعبه اکباتان",
    status: "answered",
    createdAt: "2026-08-01T14:00:00",
  },
  {
    id: "cm3",
    name: "دفتر فنی آذر",
    mobile: "09197654321",
    subject: "پیش‌فاکتور عمده",
    status: "new",
    createdAt: "2026-07-31T11:30:00",
  },
];

export const systemLogs: SystemLogRow[] = [
  {
    id: "log1",
    at: "2026-08-02T12:05:00",
    actor: "admin",
    action: "login",
    source: "admin",
    entity: "session",
    detail: "ورود موفق از پنل",
  },
  {
    id: "log2",
    at: "2026-08-02T11:50:00",
    actor: "مینا صالحی",
    action: "pos.open",
    source: "branch",
    entity: "reg1",
    detail: "باز کردن صندوق شعبه ونک",
  },
  {
    id: "log3",
    at: "2026-08-02T11:40:00",
    actor: "api",
    action: "order.create",
    source: "api",
    entity: "ON-1405-18421",
    detail: "ثبت سفارش آنلاین",
  },
  {
    id: "log4",
    at: "2026-08-02T11:20:00",
    actor: "الهام فرهادی",
    action: "ticket.assign",
    source: "admin",
    entity: "tkt1",
    detail: "تخصیص تیکت تأخیر ارسال",
  },
  {
    id: "log5",
    at: "2026-08-02T10:55:00",
    actor: "system",
    action: "stock.alert",
    source: "system",
    entity: "PEN-PSK-BLU-07",
    detail: "هشدار موجودی کم — ونک",
  },
  {
    id: "log6",
    at: "2026-08-02T10:30:00",
    actor: "api",
    action: "payment.success",
    source: "api",
    entity: "pay-1",
    detail: "پرداخت درگاه موفق",
  },
  {
    id: "log7",
    at: "2026-08-02T09:45:00",
    actor: "رضا کاظمی",
    action: "pos.sale",
    source: "branch",
    entity: "EK-1405-4410",
    detail: "فروش صندوق اکباتان",
  },
  {
    id: "log8",
    at: "2026-08-01T18:20:00",
    actor: "admin",
    action: "banner.update",
    source: "admin",
    entity: "bn1",
    detail: "ویرایش اسلایدر بازگشت به مدرسه",
  },
  {
    id: "log9",
    at: "2026-08-01T16:10:00",
    actor: "api",
    action: "cart.abandon",
    source: "api",
    entity: "cart2",
    detail: "سبد مهمان رها شد",
  },
  {
    id: "log10",
    at: "2026-08-01T14:00:00",
    actor: "system",
    action: "backup",
    source: "system",
    entity: "db",
    detail: "بک‌آپ روزانه دمو",
  },
  {
    id: "log11",
    at: "2026-08-01T12:30:00",
    actor: "یاسمن طاهری",
    action: "ticket.reply",
    source: "admin",
    entity: "tkt2",
    detail: "پاسخ به تیکت عمده",
  },
  {
    id: "log12",
    at: "2026-07-31T20:00:00",
    actor: "api",
    action: "user.register",
    source: "api",
    entity: "acc5",
    detail: "ثبت‌نام کاربر جدید",
  },
  {
    id: "log13",
    at: "2026-07-31T15:40:00",
    actor: "الهام فرهادی",
    action: "shipment.update",
    source: "admin",
    entity: "ON-1405-18415",
    detail: "وضعیت ارسال → shipped",
  },
  {
    id: "log14",
    at: "2026-07-30T11:00:00",
    actor: "admin",
    action: "coupon.create",
    source: "admin",
    entity: "CART10",
    detail: "ایجاد کوپن سایت",
  },
  {
    id: "log15",
    at: "2026-07-30T09:20:00",
    actor: "system",
    action: "stock.alert",
    source: "system",
    entity: "CASE-FAB-01",
    detail: "هشدار موجودی کم — اکباتان",
  },
  {
    id: "log16",
    at: "2026-07-29T17:50:00",
    actor: "api",
    action: "wishlist.add",
    source: "api",
    entity: "wi3",
    detail: "افزودن به علاقه‌مندی",
  },
  {
    id: "log17",
    at: "2026-07-29T10:10:00",
    actor: "مینا صالحی",
    action: "pos.close",
    source: "branch",
    entity: "reg-old",
    detail: "بستن صندوق شیفت صبح ونک",
  },
  {
    id: "log18",
    at: "2026-07-28T13:00:00",
    actor: "admin",
    action: "role.update",
    source: "admin",
    entity: "cashier",
    detail: "به‌روزرسانی دسترسی صندوقدار",
  },
  {
    id: "log19",
    at: "2026-07-28T08:40:00",
    actor: "api",
    action: "payment.failed",
    source: "api",
    entity: "pay-12",
    detail: "پرداخت ناموفق — تلاش مجدد",
  },
  {
    id: "log20",
    at: "2026-07-27T19:15:00",
    actor: "system",
    action: "cron.cleanup",
    source: "system",
    entity: "sessions",
    detail: "پاکسازی نشست‌های منقضی",
  },
  {
    id: "log21",
    at: "2026-07-27T11:05:00",
    actor: "الهام فرهادی",
    action: "faq.publish",
    source: "admin",
    entity: "faq4",
    detail: "انتشار FAQ شعب",
  },
  {
    id: "log22",
    at: "2026-07-26T16:30:00",
    actor: "api",
    action: "order.cancel",
    source: "api",
    entity: "ON-1405-18200",
    detail: "لغو سفارش توسط مشتری",
  },
  {
    id: "log23",
    at: "2026-07-26T09:00:00",
    actor: "admin",
    action: "login.failed",
    source: "admin",
    entity: "session",
    detail: "رمز اشتباه — IP نمونه",
  },
  {
    id: "log24",
    at: "2026-07-25T14:45:00",
    actor: "رضا کاظمی",
    action: "stock.adjust",
    source: "branch",
    entity: "adj-ek-12",
    detail: "تعدیل موجودی اکباتان",
  },
];

export const bannerKindLabels: Record<SiteBanner["kind"], string> = {
  slider: "اسلایدر",
  banner: "بنر",
  campaign: "کمپین",
};

export const logSourceLabels: Record<SystemLogRow["source"], string> = {
  admin: "ادمین",
  api: "API",
  system: "سیستم",
  branch: "شعبه",
};
