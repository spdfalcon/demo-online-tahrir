export type NavItem = {
  label: string;
  href?: string;
  children?: { label: string; href: string }[];
};

export const navigation: NavItem[] = [
  { label: "خانه", href: "/" },
  {
    label: "مدیریت کاربران",
    children: [
      { label: "کاربران", href: "/users" },
      { label: "نقش‌ها", href: "/roles" },
      { label: "نمایندگان فروش", href: "/sales-commission-agents" },
    ],
  },
  {
    label: "مخاطبین",
    children: [
      { label: "تأمین‌کنندگان", href: "/contacts?type=supplier" },
      { label: "مشتریان", href: "/contacts?type=customer" },
      { label: "گروه‌های مشتریان", href: "/customer-group" },
      { label: "وارد کردن مخاطبین", href: "/contacts/import" },
    ],
  },
  {
    label: "کالاها",
    children: [
      { label: "کالاها", href: "/products" },
      { label: "افزودن کالا", href: "/products/create" },
      { label: "بروزرسانی قیمت", href: "/update-product-price" },
      { label: "چاپ برچسب‌ها", href: "/labels" },
      { label: "تنوع‌ها", href: "/variation-templates" },
      { label: "وارد کردن کالاها", href: "/import-products" },
      { label: "وارد کردن موجودی", href: "/import-opening-stock" },
      { label: "گروه قیمت فروش", href: "/selling-price-group" },
      { label: "واحدها", href: "/units" },
      { label: "دسته‌ها", href: "/categories" },
      { label: "برندها", href: "/brands" },
      { label: "گارانتی", href: "/warranties" },
    ],
  },
  {
    label: "خریدها",
    children: [
      { label: "خریدها", href: "/purchases" },
      { label: "افزودن خرید", href: "/purchases/create" },
      { label: "مرجوعی خرید", href: "/purchase-return" },
    ],
  },
  {
    label: "فروش‌ها",
    children: [
      { label: "فروش‌ها", href: "/sells" },
      { label: "افزودن فروش", href: "/sells/create" },
      { label: "لیست صندوق", href: "/pos" },
      { label: "صندوق (POS)", href: "/pos/create" },
      { label: "پیش‌نویس‌ها", href: "/sells/drafts" },
      { label: "فاکتورهای مظنه", href: "/sells/quotations" },
      { label: "مرجوعی‌ها", href: "/sell-return" },
      { label: "عملیات سفارش آنلاین", href: "/fulfillment" },
      { label: "محموله‌ها", href: "/shipments" },
      { label: "تخفیفات", href: "/discount" },
      { label: "ورود اطلاعات فروش", href: "/import-sales" },
    ],
  },
  {
    label: "انتقال موجودی",
    children: [
      { label: "انتقال موجودی", href: "/stock-transfers" },
      { label: "افزودن انتقال موجودی", href: "/stock-transfers/create" },
    ],
  },
  {
    label: "تعدیل موجودی",
    children: [
      { label: "تعدیل موجودی", href: "/stock-adjustments" },
      { label: "افزودن تعدیل موجودی", href: "/stock-adjustments/create" },
    ],
  },
  {
    label: "هزینه‌ها",
    children: [
      { label: "هزینه‌ها", href: "/expenses" },
      { label: "افزودن هزینه", href: "/expenses/create" },
      { label: "دسته‌های هزینه", href: "/expense-categories" },
    ],
  },
  {
    label: "خزانه",
    children: [
      { label: "حساب‌ها", href: "/account/account" },
      { label: "ترازنامه", href: "/account/balance-sheet" },
      { label: "تراز آزمایشی", href: "/account/trial-balance" },
      { label: "جریان نقدی", href: "/account/cash-flow" },
      { label: "گزارش تراکنش‌ها", href: "/account/payment-account-report" },
    ],
  },
  {
    label: "تحلیل و کنترل",
    children: [
      { label: "فروش تحلیلی", href: "/analytics/reports/sales" },
      { label: "کالاها (وضعیت)", href: "/analytics/reports/products" },
      { label: "انبار و ارسال", href: "/analytics/reports/warehouse" },
      { label: "مشتریان", href: "/analytics/reports/customers" },
      { label: "باشگاه مشتریان", href: "/analytics/reports/club" },
      { label: "کیف پول", href: "/analytics/reports/wallet" },
      { label: "سود و زیان", href: "/analytics/reports/profit-loss" },
      { label: "پرداخت‌ها", href: "/analytics/reports/payments" },
      { label: "کوپن‌ها", href: "/analytics/reports/coupons" },
      { label: "سفارشات", href: "/analytics/reports/orders" },
      { label: "سبد خرید", href: "/analytics/reports/cart" },
      { label: "علاقه‌مندی‌ها", href: "/analytics/reports/wishlist" },
      { label: "حساب‌ها", href: "/analytics/reports/accounts" },
      { label: "تنظیمات سایت", href: "/analytics/reports/site" },
      { label: "اطلاع‌رسانی", href: "/analytics/reports/alerts" },
      { label: "پشتیبانی", href: "/analytics/reports/support" },
      { label: "لاگ سیستم", href: "/analytics/reports/logs" },
      { label: "عملیات فروش", href: "/analytics/ops/sales" },
      { label: "عملیات کالاها", href: "/analytics/ops/products" },
      { label: "عملیات انبار", href: "/analytics/ops/warehouse" },
      { label: "عملیات باشگاه", href: "/analytics/ops/club" },
      { label: "عملیات کیف پول", href: "/analytics/ops/wallet" },
      { label: "عملیات پرداخت", href: "/analytics/ops/payments" },
      { label: "عملیات کوپن", href: "/analytics/ops/coupons" },
      { label: "عملیات سبد", href: "/analytics/ops/cart" },
      { label: "عملیات علاقه‌مندی", href: "/analytics/ops/wishlist" },
      { label: "عملیات حساب‌ها", href: "/analytics/ops/accounts" },
      { label: "عملیات سایت", href: "/analytics/ops/site" },
      { label: "عملیات اطلاع‌رسانی", href: "/analytics/ops/alerts" },
      { label: "عملیات پشتیبانی", href: "/analytics/ops/support" },
      { label: "عملیات لاگ", href: "/analytics/ops/logs" },
    ],
  },
  {
    label: "گزارشات",
    children: [
      { label: "گزارش سود / زیان", href: "/reports/profit-loss" },
      { label: "گزارش خرید", href: "/reports/purchase-report" },
      { label: "گزارش فروش", href: "/reports/sale-report" },
      { label: "گزارش خرید و فروش", href: "/reports/purchase-sell" },
      { label: "گزارش مالیات", href: "/reports/tax-report" },
      { label: "تأمین‌کننده و مشتری", href: "/reports/customer-supplier" },
      { label: "گروه مشتری", href: "/reports/customer-group" },
      { label: "گزارش موجودی", href: "/reports/stock-report" },
      { label: "تعدیل موجودی", href: "/reports/stock-adjustment-report" },
      { label: "کالاهای پرطرفدار", href: "/reports/trending-products" },
      { label: "گزارش کالاها", href: "/reports/items-report" },
      { label: "خرید کالا", href: "/reports/product-purchase-report" },
      { label: "فروش کالا", href: "/reports/product-sell-report" },
      { label: "مرجوعی فروش کالا", href: "/reports/product-sell-return-report" },
      { label: "پرداخت خرید", href: "/reports/purchase-payment-report" },
      { label: "دریافت فروش", href: "/reports/sell-payment-report" },
      { label: "گزارش هزینه", href: "/reports/expense-report" },
      { label: "گزارش صندوق", href: "/reports/register-report" },
      { label: "نماینده فروش", href: "/reports/sales-representative" },
      { label: "گزارش فعالیت", href: "/reports/activity-log" },
    ],
  },
  { label: "الگوهای اعلان", href: "/notification-templates" },
  {
    label: "تنظیمات",
    children: [
      { label: "تنظیمات کسب‌وکار", href: "/business/settings" },
      { label: "محل‌های کسب‌وکار", href: "/business-location" },
      { label: "تنظیمات فاکتور", href: "/invoice-schemes" },
      { label: "تنظیمات بارکد", href: "/barcodes" },
      { label: "تنظیمات چاپگر", href: "/printers" },
      { label: "نرخ مالیات", href: "/tax-rates" },
    ],
  },
  {
    label: "ارتباط با مشتری (CRM)",
    children: [
      { label: "داشبورد CRM", href: "/crm/dashboard" },
      { label: "سرنخ‌ها", href: "/crm/leads" },
      { label: "پیگیری‌ها", href: "/crm/follow-ups" },
      { label: "تقویم پیگیری", href: "/crm/calendar" },
      { label: "کمپین‌ها", href: "/crm/campaigns" },
      { label: "تیکت پشتیبانی", href: "/crm/tickets" },
    ],
  },
  {
    label: "منابع انسانی",
    children: [
      { label: "داشبورد HR", href: "/hrm/dashboard" },
      { label: "کارمندان", href: "/hrm/employees" },
      { label: "حضور و غیاب", href: "/hrm/attendance" },
      { label: "مرخصی‌ها", href: "/hrm/leaves" },
      { label: "حقوق و دستمزد", href: "/hrm/payroll" },
    ],
  },
  {
    label: "ضروریات",
    children: [
      { label: "Todo / یادآورها", href: "/essentials/todo" },
      { label: "اسناد / یادداشت‌ها", href: "/essentials/documents" },
      { label: "پیام‌های داخلی", href: "/essentials/messages" },
    ],
  },
  {
    label: "انبارگردانی",
    children: [
      { label: "دوره‌های انبارگردانی", href: "/inventory" },
    ],
  },
  {
    label: "وب سرویس",
    children: [{ label: "مستندات", href: "/docs" }],
  },
];

export function findNavTitle(pathname: string) {
  if (pathname === "/getting-started") return "شروع سریع";
  for (const item of navigation) {
    if (item.href === pathname) return item.label;
    const child = item.children?.find((c) => c.href.split("?")[0] === pathname);
    if (child) return child.label;
  }
  return "آنلاین تحریر";
}
