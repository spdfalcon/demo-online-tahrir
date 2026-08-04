import { customers } from "@/lib/data/customers";
import { customerRfmProfiles } from "@/lib/data/analytics/customers-rfm";
import type { Channel, LocationId } from "@/lib/types";

export const CLUB_LEVELS = [
  { id: "bronze", label: "برنز", color: "#b45309", minPoints: 0 },
  { id: "silver", label: "نقره", color: "#64748b", minPoints: 2_000 },
  { id: "gold", label: "طلا", color: "#ca8a04", minPoints: 8_000 },
  { id: "platinum", label: "پلاتین", color: "#7c3aed", minPoints: 20_000 },
] as const;

export type ClubLevelId = (typeof CLUB_LEVELS)[number]["id"];

export type PointSource = "online" | "pos" | "campaign" | "manual" | "redeem";

export type ClubPointEvent = {
  id: string;
  date: string;
  customerId: string;
  customerName: string;
  mobile: string;
  source: PointSource;
  kind: "earn" | "redeem" | "adjust";
  points: number;
  balanceAfter: number;
  locationId: LocationId;
  channel: Channel;
  orderRef?: string;
  note: string;
};

export type ClubMember = {
  id: string;
  customerId: string;
  code: string;
  name: string;
  mobile: string;
  level: ClubLevelId;
  pointsAvailable: number;
  pointsLifetime: number;
  joinedAt: string;
  preferredChannel: Channel;
  homeLocationId: LocationId;
};

export type ClubRule = {
  id: string;
  title: string;
  source: PointSource;
  rateLabel: string;
  active: boolean;
  channel: Channel | "all";
};

export type ClubReward = {
  id: string;
  title: string;
  costPoints: number;
  stock: number;
  redeemed: number;
  active: boolean;
};

const clubCustomerIds = customerRfmProfiles
  .filter((p) => p.clubMember)
  .map((p) => p.customerId);

function levelFor(points: number): ClubLevelId {
  if (points >= 20_000) return "platinum";
  if (points >= 8_000) return "gold";
  if (points >= 2_000) return "silver";
  return "bronze";
}

export const clubMembers: ClubMember[] = clubCustomerIds.map((cid, i) => {
  const c = customers.find((x) => x.id === cid)!;
  const lifetime = 1_200 + i * 1_850 + (c.orderCount * 420);
  const available = Math.round(lifetime * (0.35 + (i % 5) * 0.08));
  return {
    id: `cm-${cid}`,
    customerId: cid,
    code: `CLB-${1405}${String(i + 1).padStart(3, "0")}`,
    name: c.name,
    mobile: c.mobile,
    level: levelFor(lifetime),
    pointsAvailable: available,
    pointsLifetime: lifetime,
    joinedAt: c.createdAt.slice(0, 10),
    preferredChannel: c.preferredChannel,
    homeLocationId: c.nearestLocationId,
  };
});

/** Point ledger spanning recent demo days — includes Vanak POS rows for branch filter demo. */
export const clubPointEvents: ClubPointEvent[] = [
  {
    id: "pe1",
    date: "2026-08-02T09:20:00",
    customerId: "c1",
    customerName: "سارا محمدی",
    mobile: "09121234567",
    source: "online",
    kind: "earn",
    points: 128,
    balanceAfter: 4120,
    locationId: "LOC-ON",
    channel: "online",
    orderRef: "ON-1405-18421",
    note: "خرید آنلاین — ۱٪ مبلغ",
  },
  {
    id: "pe2",
    date: "2026-08-02T09:45:00",
    customerId: "c7",
    customerName: "نازنین احمدی",
    mobile: "09191112233",
    source: "pos",
    kind: "earn",
    points: 32,
    balanceAfter: 890,
    locationId: "LOC-SH",
    channel: "instore",
    orderRef: "SH-1405-3102",
    note: "خرید صندوق شریعتی",
  },
  {
    id: "pe3",
    date: "2026-08-02T10:35:00",
    customerId: "c3",
    customerName: "رضا کریمی",
    mobile: "09351239876",
    source: "pos",
    kind: "earn",
    points: 89,
    balanceAfter: 1560,
    locationId: "LOC-EK",
    channel: "instore",
    orderRef: "EK-1405-4410",
    note: "خرید صندوق اکباتان",
  },
  {
    id: "pe4",
    date: "2026-08-02T11:40:00",
    customerId: "c5",
    customerName: "پویا رضایی",
    mobile: "09012345678",
    source: "online",
    kind: "earn",
    points: 215,
    balanceAfter: 5280,
    locationId: "LOC-ON",
    channel: "online",
    orderRef: "ON-1405-18415",
    note: "خرید آنلاین",
  },
  {
    id: "pe5",
    date: "2026-08-02T12:15:00",
    customerId: "c20",
    customerName: "فرهاد سلیمی",
    mobile: "09125554433",
    source: "pos",
    kind: "earn",
    points: 156,
    balanceAfter: 2340,
    locationId: "LOC-VN",
    channel: "instore",
    orderRef: "VN-1405-9019",
    note: "خرید صندوق ونک",
  },
  {
    id: "pe6",
    date: "2026-08-02T13:05:00",
    customerId: "c10",
    customerName: "مریم حسینی",
    mobile: "09370001122",
    source: "redeem",
    kind: "redeem",
    points: -500,
    balanceAfter: 2100,
    locationId: "LOC-ON",
    channel: "online",
    orderRef: "ON-1405-18410",
    note: "مصرف امتیاز — تخفیف ۵۰ هزار",
  },
  {
    id: "pe7",
    date: "2026-08-01T16:20:00",
    customerId: "c20",
    customerName: "فرهاد سلیمی",
    mobile: "09125554433",
    source: "pos",
    kind: "earn",
    points: 98,
    balanceAfter: 2184,
    locationId: "LOC-VN",
    channel: "instore",
    orderRef: "VN-1405-9012",
    note: "خرید صندوق ونک",
  },
  {
    id: "pe8",
    date: "2026-08-01T11:10:00",
    customerId: "c23",
    customerName: "پیش‌دبستانی شکوفه",
    mobile: "02177889900",
    source: "pos",
    kind: "earn",
    points: 420,
    balanceAfter: 3120,
    locationId: "LOC-VN",
    channel: "instore",
    orderRef: "VN-1405-9008",
    note: "خرید عمده سبک در شعبه ونک",
  },
  {
    id: "pe9",
    date: "2026-07-30T19:40:00",
    customerId: "c14",
    customerName: "یلدا قربانی",
    mobile: "09211223344",
    source: "campaign",
    kind: "earn",
    points: 300,
    balanceAfter: 980,
    locationId: "LOC-ON",
    channel: "online",
    note: "کمپین بازگشت به مدرسه",
  },
  {
    id: "pe10",
    date: "2026-07-29T14:00:00",
    customerId: "c16",
    customerName: "حسین باقری",
    mobile: "09126667788",
    source: "online",
    kind: "earn",
    points: 175,
    balanceAfter: 2650,
    locationId: "LOC-ON",
    channel: "online",
    orderRef: "ON-1405-18390",
    note: "خرید آنلاین",
  },
  {
    id: "pe11",
    date: "2026-07-28T10:25:00",
    customerId: "c12",
    customerName: "علی نوری",
    mobile: "09120003344",
    source: "pos",
    kind: "earn",
    points: 45,
    balanceAfter: 410,
    locationId: "LOC-EK",
    channel: "instore",
    orderRef: "EK-1405-4388",
    note: "خرید صندوق اکباتان",
  },
  {
    id: "pe12",
    date: "2026-07-27T18:50:00",
    customerId: "c24",
    customerName: "کیان شفیعی",
    mobile: "09126667788",
    source: "manual",
    kind: "adjust",
    points: 200,
    balanceAfter: 4400,
    locationId: "LOC-ON",
    channel: "online",
    note: "تعدیل دستی پشتیبانی",
  },
  {
    id: "pe13",
    date: "2026-07-26T12:30:00",
    customerId: "c20",
    customerName: "فرهاد سلیمی",
    mobile: "09125554433",
    source: "pos",
    kind: "earn",
    points: 72,
    balanceAfter: 2086,
    locationId: "LOC-VN",
    channel: "instore",
    orderRef: "VN-1405-8995",
    note: "خرید صندوق ونک",
  },
  {
    id: "pe14",
    date: "2026-07-25T09:15:00",
    customerId: "c22",
    customerName: "الهام کاظمی",
    mobile: "09021998877",
    source: "online",
    kind: "earn",
    points: 110,
    balanceAfter: 1980,
    locationId: "LOC-ON",
    channel: "online",
    orderRef: "ON-1405-18370",
    note: "خرید آنلاین",
  },
  {
    id: "pe15",
    date: "2026-07-24T17:05:00",
    customerId: "c1",
    customerName: "سارا محمدی",
    mobile: "09121234567",
    source: "pos",
    kind: "earn",
    points: 64,
    balanceAfter: 3992,
    locationId: "LOC-VN",
    channel: "instore",
    orderRef: "VN-1405-8980",
    note: "خرید حضوری ونک (عضو آنلاین)",
  },
  {
    id: "pe16",
    date: "2026-07-22T11:45:00",
    customerId: "c25",
    customerName: "مهدی جعفری",
    mobile: "09354445566",
    source: "campaign",
    kind: "earn",
    points: 150,
    balanceAfter: 150,
    locationId: "LOC-ON",
    channel: "online",
    note: "امتیاز خوش‌آمدگویی",
  },
  {
    id: "pe17",
    date: "2026-07-20T15:30:00",
    customerId: "c5",
    customerName: "پویا رضایی",
    mobile: "09012345678",
    source: "redeem",
    kind: "redeem",
    points: -250,
    balanceAfter: 5065,
    locationId: "LOC-ON",
    channel: "online",
    note: "مصرف امتیاز — ارسال رایگان",
  },
  {
    id: "pe18",
    date: "2026-07-18T13:20:00",
    customerId: "c7",
    customerName: "نازنین احمدی",
    mobile: "09191112233",
    source: "pos",
    kind: "earn",
    points: 28,
    balanceAfter: 858,
    locationId: "LOC-SH",
    channel: "instore",
    orderRef: "SH-1405-3088",
    note: "خرید صندوق شریعتی",
  },
];

export const clubRules: ClubRule[] = [
  {
    id: "rule1",
    title: "امتیاز خرید آنلاین",
    source: "online",
    rateLabel: "۱ امتیاز به ازای هر ۱۰٬۰۰۰ تومان",
    active: true,
    channel: "online",
  },
  {
    id: "rule2",
    title: "امتیاز خرید صندوق",
    source: "pos",
    rateLabel: "۱ امتیاز به ازای هر ۱۰٬۰۰۰ تومان در شعبه",
    active: true,
    channel: "instore",
  },
  {
    id: "rule3",
    title: "کمپین فصلی",
    source: "campaign",
    rateLabel: "۳۰۰ امتیاز ثابت برای ثبت‌نام در کمپین",
    active: true,
    channel: "all",
  },
  {
    id: "rule4",
    title: "خرید عمده",
    source: "online",
    rateLabel: "۰٫۵ امتیاز به ازای هر ۱۰٬۰۰۰ تومان",
    active: false,
    channel: "wholesale",
  },
];

export const clubRewards: ClubReward[] = [
  {
    id: "rw1",
    title: "تخفیف ۵۰ هزار تومانی",
    costPoints: 500,
    stock: 200,
    redeemed: 48,
    active: true,
  },
  {
    id: "rw2",
    title: "ارسال رایگان",
    costPoints: 250,
    stock: 500,
    redeemed: 112,
    active: true,
  },
  {
    id: "rw3",
    title: "جامدادی پارسیکار",
    costPoints: 1_200,
    stock: 40,
    redeemed: 9,
    active: true,
  },
  {
    id: "rw4",
    title: "بن خرید ۱۰۰ هزار",
    costPoints: 1_000,
    stock: 80,
    redeemed: 22,
    active: false,
  },
];

export const pointSourceLabels: Record<PointSource, string> = {
  online: "خرید آنلاین",
  pos: "صندوق POS",
  campaign: "کمپین",
  manual: "دستی",
  redeem: "مصرف",
};

export const pointSourceColors: Record<PointSource, string> = {
  online: "#0f766e",
  pos: "#d97706",
  campaign: "#7c3aed",
  manual: "#64748b",
  redeem: "#e11d48",
};

export function clubLevelLabel(id: ClubLevelId) {
  return CLUB_LEVELS.find((l) => l.id === id)?.label ?? id;
}

export function clubLevelColor(id: ClubLevelId) {
  return CLUB_LEVELS.find((l) => l.id === id)?.color ?? "#64748b";
}
