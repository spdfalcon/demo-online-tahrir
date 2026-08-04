import type { CustomerGroup, CustomerGroupId } from "@/lib/types";

export const customerGroups: CustomerGroup[] = [
  {
    id: "retail",
    name: "خرده‌فروشی",
    description: "مشتریان عادی حضوری و آنلاین با خرید تکی",
    defaultDiscount: 0,
    targetChannel: "instore",
    memberCount: 0,
    color: "#059669",
    sellingPriceGroup: "قیمت خرده",
  },
  {
    id: "wholesale",
    name: "عمده",
    description: "فروشگاه‌ها و پخش‌های همکار با فاکتور عمده",
    defaultDiscount: 12,
    targetChannel: "wholesale",
    memberCount: 0,
    color: "#d97706",
    sellingPriceGroup: "قیمت عمده",
  },
  {
    id: "school",
    name: "مدرسه / آموزشگاه",
    description: "مدارس، آموزشگاه‌ها و سفارش‌های فصلی تحریر",
    defaultDiscount: 8,
    targetChannel: "wholesale",
    memberCount: 0,
    color: "#2563eb",
    sellingPriceGroup: "قیمت مدرسه",
  },
  {
    id: "org",
    name: "سازمانی",
    description: "ادارات، شرکت‌ها و خرید ملزومات اداری",
    defaultDiscount: 10,
    targetChannel: "online",
    memberCount: 0,
    color: "#0f766e",
    sellingPriceGroup: "قیمت سازمانی",
  },
  {
    id: "online",
    name: "فروشگاه آنلاین",
    description: "مشتریان ثبت‌نام‌شده از سایت و سفارش وب",
    defaultDiscount: 0,
    targetChannel: "online",
    memberCount: 0,
    color: "#7c3aed",
    sellingPriceGroup: "قیمت خرده آنلاین",
  },
];

export const customerGroupMap = Object.fromEntries(
  customerGroups.map((group) => [group.id, group]),
) as Record<CustomerGroup["id"], CustomerGroup>;

export function getCustomerGroupName(id: CustomerGroup["id"]) {
  return customerGroupMap[id as CustomerGroupId]?.name ?? String(id);
}
