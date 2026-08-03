export type DeliverySlice = {
  id: string;
  label: string;
  startHour: number;
  endHour: number;
  capacity: number;
  deadlineHours: number;
  minDays: number;
  closeDay: "friday" | "none";
  active: boolean;
};

export type ShippingHoliday = {
  id: string;
  title: string;
  date: string;
  recurring: boolean;
  note?: string;
};

export const deliverySlices: DeliverySlice[] = [
  {
    id: "slice-9",
    label: "۹–۱۲",
    startHour: 9,
    endHour: 12,
    capacity: 18,
    deadlineHours: 14,
    minDays: 1,
    closeDay: "friday",
    active: true,
  },
  {
    id: "slice-12",
    label: "۱۲–۱۵",
    startHour: 12,
    endHour: 15,
    capacity: 22,
    deadlineHours: 16,
    minDays: 1,
    closeDay: "friday",
    active: true,
  },
  {
    id: "slice-15",
    label: "۱۵–۱۸",
    startHour: 15,
    endHour: 18,
    capacity: 24,
    deadlineHours: 18,
    minDays: 0,
    closeDay: "friday",
    active: true,
  },
  {
    id: "slice-18",
    label: "۱۸–۲۱",
    startHour: 18,
    endHour: 21,
    capacity: 16,
    deadlineHours: 12,
    minDays: 1,
    closeDay: "friday",
    active: true,
  },
  {
    id: "slice-express",
    label: "اکسپرس نیم‌روزه",
    startHour: 10,
    endHour: 14,
    capacity: 8,
    deadlineHours: 6,
    minDays: 0,
    closeDay: "friday",
    active: false,
  },
];

export const shippingHolidays: ShippingHoliday[] = [
  {
    id: "hol-1",
    title: "تعطیلی جمعه",
    date: "2026-08-07",
    recurring: true,
    note: "ارسال آنلاین انجام نمی‌شود",
  },
  {
    id: "hol-2",
    title: "تعطیلات رسمی",
    date: "2026-08-17",
    recurring: false,
    note: "انبار مرکزی و پیک تعطیل",
  },
  {
    id: "hol-3",
    title: "موجودی‌گیری انبار مرکزی",
    date: "2026-08-10",
    recurring: false,
    note: "فقط تحویل حضوری شعب فعال است",
  },
];
