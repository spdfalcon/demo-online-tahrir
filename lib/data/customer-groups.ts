import type { CustomerGroup } from "@/lib/types";

export const customerGroups: CustomerGroup[] = [
  {
    id: "retail",
    name: "خرده‌فروشی",
    description: "مشتریان عادی حضوری و آنلاین با خرید تکی",
    defaultDiscount: 0,
    targetChannel: "instore",
    memberCount: 0,
    color: "#059669",
  },
  {
    id: "wholesale",
    name: "عمده",
    description: "فروشگاه‌ها و پخش‌های همکار با فاکتور عمده",
    defaultDiscount: 12,
    targetChannel: "wholesale",
    memberCount: 0,
    color: "#d97706",
  },
  {
    id: "school",
    name: "مدرسه / آموزشگاه",
    description: "مدارس، آموزشگاه‌ها و سفارش‌های فصلی تحریر",
    defaultDiscount: 8,
    targetChannel: "wholesale",
    memberCount: 0,
    color: "#2563eb",
  },
  {
    id: "org",
    name: "سازمانی",
    description: "ادارات، شرکت‌ها و خرید ملزومات اداری",
    defaultDiscount: 10,
    targetChannel: "online",
    memberCount: 0,
    color: "#0f766e",
  },
];

export const customerGroupMap = Object.fromEntries(
  customerGroups.map((group) => [group.id, group]),
) as Record<CustomerGroup["id"], CustomerGroup>;

export function getCustomerGroupName(id: CustomerGroup["id"]) {
  return customerGroupMap[id]?.name ?? id;
}
