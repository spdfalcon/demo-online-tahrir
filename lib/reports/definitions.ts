import {
  Activity,
  ArrowLeftRight,
  BadgePercent,
  Boxes,
  CircleDollarSign,
  ClipboardList,
  Package,
  Receipt,
  ShoppingBag,
  Store,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { activities } from "@/lib/data/activities";
import { channelColors, channelLabels } from "@/lib/data/channels";
import { customers } from "@/lib/data/customers";
import { customerGroups } from "@/lib/data/customer-groups";
import {
  expenseCategories,
  expenses,
  getExpenseCategoryName,
} from "@/lib/data/expenses";
import { getLocationName, locations } from "@/lib/data/locations";
import { posSessions } from "@/lib/data/pos";
import { products, getProductTotalStock } from "@/lib/data/products";
import { purchases } from "@/lib/data/purchases";
import { saleReturns } from "@/lib/data/sale-extras";
import { sales } from "@/lib/data/sales";
import {
  stockAdjustmentReasonLabels,
  stockAdjustments,
} from "@/lib/data/stock-adjustments";
import { suppliers } from "@/lib/data/suppliers";
import {
  inDatePreset,
  matchChannel,
  matchLocation,
} from "@/lib/reports/filters";
import type { ReportDefinition } from "@/lib/reports/types";
import type { Channel, LocationId } from "@/lib/types";
import { formatMoney, formatNumber } from "@/lib/utils/format";

const COLORS = ["#0f766e", "#2563eb", "#d97706", "#e11d48", "#64748b", "#7c3aed"];

const salesAgents = [
  { id: "a1", name: "پویا اکبری", channel: "online" as Channel, locationId: "LOC-ON" as LocationId, rate: 3 },
  { id: "a2", name: "مینا صالحی", channel: "instore" as Channel, locationId: "LOC-VN" as LocationId, rate: 2 },
  { id: "a3", name: "رضا کاظمی", channel: "instore" as Channel, locationId: "LOC-EK" as LocationId, rate: 2 },
  { id: "a4", name: "الهام فرهادی", channel: "wholesale" as Channel, locationId: "LOC-ON" as LocationId, rate: 4 },
];

function filterSales(ctx: Parameters<ReportDefinition["build"]>[0]) {
  return sales.filter(
    (sale) =>
      inDatePreset(sale.date, ctx.datePreset) &&
      matchLocation(sale.locationId, ctx.locationId) &&
      matchChannel(sale.channel, ctx.channel),
  );
}

function filterPurchases(ctx: Parameters<ReportDefinition["build"]>[0]) {
  return purchases.filter(
    (purchase) =>
      inDatePreset(purchase.date, ctx.datePreset) &&
      matchLocation(purchase.locationId, ctx.locationId),
  );
}

function filterExpenses(ctx: Parameters<ReportDefinition["build"]>[0]) {
  return expenses.filter(
    (expense) =>
      expense.paymentStatus !== "cancelled" &&
      inDatePreset(expense.date, ctx.datePreset) &&
      matchLocation(expense.locationId, ctx.locationId),
  );
}

export const reportDefinitions: ReportDefinition[] = [
  {
    slug: "profit-loss",
    title: "گزارش سود / زیان",
    description: "درآمد فروش منهای بهای تمام‌شده و هزینه؛ تفکیک کانال",
    showChannelFilter: true,
    build(ctx) {
      const saleRows = filterSales(ctx);
      const expenseRows = filterExpenses(ctx);
      const revenue = saleRows.reduce((s, r) => s + r.amount, 0);
      const cogs = saleRows.reduce((s, r) => s + r.cost, 0);
      const expenseTotal = expenseRows.reduce((s, r) => s + r.amount, 0);
      const gross = revenue - cogs;
      const net = gross - expenseTotal;

      const byChannel = (Object.keys(channelLabels) as Channel[]).map(
        (channel, index) => {
          const rows = saleRows.filter((sale) => sale.channel === channel);
          const rev = rows.reduce((s, r) => s + r.amount, 0);
          const cost = rows.reduce((s, r) => s + r.cost, 0);
          return {
            channel: channelLabels[channel],
            revenue: rev,
            cogs: cost,
            gross: rev - cost,
            color: channelColors[channel] ?? COLORS[index],
          };
        },
      );

      return {
        kpis: [
          {
            title: "درآمد فروش",
            value: formatMoney(revenue),
            icon: CircleDollarSign,
            accent: "teal",
          },
          {
            title: "بهای تمام‌شده",
            value: formatMoney(cogs),
            icon: Package,
            accent: "amber",
          },
          {
            title: "هزینه‌ها",
            value: formatMoney(expenseTotal),
            icon: Receipt,
            accent: "rose",
          },
          {
            title: "سود خالص تقریبی",
            value: formatMoney(net),
            icon: TrendingUp,
            accent: "blue",
          },
        ],
        columns: [
          { key: "channel", label: "کانال" },
          { key: "revenue", label: "درآمد", format: "money" },
          { key: "cogs", label: "بهای تمام‌شده", format: "money" },
          { key: "gross", label: "سود ناخالص", format: "money" },
        ],
        rows: byChannel.map(({ channel, revenue, cogs, gross }) => ({
          channel,
          revenue,
          cogs,
          gross,
        })),
        chart: {
          type: "bar",
          title: "سود ناخالص per کانال",
          data: byChannel.map((row) => ({
            name: row.channel,
            gross: row.gross,
          })),
          xKey: "name",
          bars: [{ key: "gross", name: "سود ناخالص", color: "#0f766e" }],
        },
      };
    },
  },
  {
    slug: "purchase-report",
    title: "گزارش خرید",
    description: "مبلغ خرید به‌تفکیک تأمین‌کننده و شعبه دریافت",
    build(ctx) {
      const rows = filterPurchases(ctx);
      const total = rows.reduce((s, r) => s + r.amount, 0);
      const paid = rows.reduce((s, r) => s + r.paidAmount, 0);
      const bySupplier = Object.values(
        rows.reduce<
          Record<string, { supplier: string; count: number; amount: number; paid: number }>
        >((acc, purchase) => {
          const key = purchase.supplierId;
          if (!acc[key]) {
            acc[key] = {
              supplier: purchase.supplier,
              count: 0,
              amount: 0,
              paid: 0,
            };
          }
          acc[key].count += 1;
          acc[key].amount += purchase.amount;
          acc[key].paid += purchase.paidAmount;
          return acc;
        }, {}),
      ).sort((a, b) => b.amount - a.amount);

      return {
        kpis: [
          {
            title: "مبلغ خرید",
            value: formatMoney(total),
            icon: ShoppingBag,
            accent: "teal",
          },
          {
            title: "پرداخت‌شده",
            value: formatMoney(paid),
            icon: Wallet,
            accent: "blue",
          },
          {
            title: "مانده",
            value: formatMoney(total - paid),
            icon: Receipt,
            accent: "amber",
          },
          {
            title: "تعداد فاکتور",
            value: formatNumber(rows.length),
            icon: ClipboardList,
            accent: "slate",
          },
        ],
        columns: [
          { key: "supplier", label: "تأمین‌کننده" },
          { key: "count", label: "فاکتور", format: "number" },
          { key: "amount", label: "مبلغ", format: "money" },
          { key: "paid", label: "پرداخت‌شده", format: "money" },
        ],
        rows: bySupplier,
        chart: {
          type: "bar",
          title: "خرید per تأمین‌کننده",
          data: bySupplier.slice(0, 6).map((row) => ({
            name: row.supplier.slice(0, 12),
            amount: row.amount,
          })),
          xKey: "name",
          bars: [{ key: "amount", name: "مبلغ", color: "#2563eb" }],
        },
      };
    },
  },
  {
    slug: "sale-report",
    title: "گزارش فروش",
    description: "فروش per کانال و شعبه",
    showChannelFilter: true,
    build(ctx) {
      const rows = filterSales(ctx);
      const total = rows.reduce((s, r) => s + r.amount, 0);
      const byLocation = locations
        .map((location) => {
          const items = rows.filter((sale) => sale.locationId === location.id);
          return {
            location: location.name,
            count: items.length,
            amount: items.reduce((s, r) => s + r.amount, 0),
          };
        })
        .filter((row) => row.count > 0);

      const byChannel = (Object.keys(channelLabels) as Channel[]).map(
        (channel) => ({
          name: channelLabels[channel],
          value: rows
            .filter((sale) => sale.channel === channel)
            .reduce((s, r) => s + r.amount, 0),
          color: channelColors[channel],
        }),
      );

      return {
        kpis: [
          {
            title: "فروش کل",
            value: formatMoney(total),
            icon: CircleDollarSign,
            accent: "teal",
          },
          {
            title: "تعداد فاکتور",
            value: formatNumber(rows.length),
            icon: ClipboardList,
            accent: "blue",
          },
          {
            title: "میانگین فاکتور",
            value: formatMoney(rows.length ? total / rows.length : 0),
            icon: TrendingUp,
            accent: "amber",
          },
          {
            title: "شعب فعال",
            value: formatNumber(byLocation.length),
            icon: Store,
            accent: "slate",
          },
        ],
        columns: [
          { key: "location", label: "محل" },
          { key: "count", label: "فاکتور", format: "number" },
          { key: "amount", label: "مبلغ", format: "money" },
        ],
        rows: byLocation,
        chart: {
          type: "pie",
          title: "سهم کانال‌ها",
          data: byChannel.filter((row) => row.value > 0),
        },
      };
    },
  },
  {
    slug: "purchase-sell",
    title: "گزارش خرید و فروش",
    description: "مقایسه هم‌زمان خرید و فروش",
    showChannelFilter: true,
    build(ctx) {
      const saleRows = filterSales(ctx);
      const purchaseRows = filterPurchases(ctx);
      const saleTotal = saleRows.reduce((s, r) => s + r.amount, 0);
      const purchaseTotal = purchaseRows.reduce((s, r) => s + r.amount, 0);
      const rows = locations
        .map((location) => {
          const s = saleRows
            .filter((sale) => sale.locationId === location.id)
            .reduce((sum, item) => sum + item.amount, 0);
          const p = purchaseRows
            .filter((purchase) => purchase.locationId === location.id)
            .reduce((sum, item) => sum + item.amount, 0);
          return {
            location: location.name,
            sales: s,
            purchases: p,
            net: s - p,
          };
        })
        .filter((row) => row.sales > 0 || row.purchases > 0);

      return {
        kpis: [
          {
            title: "فروش",
            value: formatMoney(saleTotal),
            icon: TrendingUp,
            accent: "teal",
          },
          {
            title: "خرید",
            value: formatMoney(purchaseTotal),
            icon: ShoppingBag,
            accent: "amber",
          },
          {
            title: "اختلاف",
            value: formatMoney(saleTotal - purchaseTotal),
            icon: ArrowLeftRight,
            accent: "blue",
          },
          {
            title: "نسبت فروش به خرید",
            value:
              purchaseTotal > 0
                ? formatNumber(Math.round((saleTotal / purchaseTotal) * 100)) + "٪"
                : "—",
            icon: BadgePercent,
            accent: "slate",
          },
        ],
        columns: [
          { key: "location", label: "محل" },
          { key: "sales", label: "فروش", format: "money" },
          { key: "purchases", label: "خرید", format: "money" },
          { key: "net", label: "خالص", format: "money" },
        ],
        rows,
        chart: {
          type: "bar",
          title: "خرید در برابر فروش",
          data: rows.map((row) => ({
            name: row.location.replace("شعبه ", "").replace("فروشگاه ", ""),
            sales: row.sales,
            purchases: row.purchases,
          })),
          xKey: "name",
          bars: [
            { key: "sales", name: "فروش", color: "#0f766e" },
            { key: "purchases", name: "خرید", color: "#d97706" },
          ],
        },
      };
    },
  },
  {
    slug: "tax-report",
    title: "گزارش مالیات",
    description: "مالیات فروش و خرید (۹٪ نمونه)",
    showChannelFilter: true,
    build(ctx) {
      const saleRows = filterSales(ctx);
      const purchaseRows = filterPurchases(ctx);
      const saleTax = saleRows.reduce(
        (s, r) => s + Math.round((r.amount * 9) / 109),
        0,
      );
      const purchaseTax = purchaseRows.reduce((s, r) => s + r.taxAmount, 0);
      const rows = [
        {
          type: "مالیات فروش",
          base: saleRows.reduce((s, r) => s + r.amount, 0),
          tax: saleTax,
        },
        {
          type: "مالیات خرید",
          base: purchaseRows.reduce((s, r) => s + r.amount, 0),
          tax: purchaseTax,
        },
        {
          type: "مالیات قابل پرداخت (تقریبی)",
          base: 0,
          tax: Math.max(0, saleTax - purchaseTax),
        },
      ];
      return {
        kpis: [
          {
            title: "مالیات فروش",
            value: formatMoney(saleTax),
            icon: BadgePercent,
            accent: "teal",
          },
          {
            title: "مالیات خرید",
            value: formatMoney(purchaseTax),
            icon: Receipt,
            accent: "amber",
          },
          {
            title: "خالص قابل پرداخت",
            value: formatMoney(Math.max(0, saleTax - purchaseTax)),
            icon: Wallet,
            accent: "blue",
          },
          {
            title: "نرخ",
            value: "۹٪",
            icon: BadgePercent,
            accent: "slate",
          },
        ],
        columns: [
          { key: "type", label: "شرح" },
          { key: "base", label: "مبلغ مبنا", format: "money" },
          { key: "tax", label: "مالیات", format: "money" },
        ],
        rows,
        chart: {
          type: "bar",
          title: "مالیات فروش و خرید",
          data: [
            { name: "فروش", tax: saleTax },
            { name: "خرید", tax: purchaseTax },
          ],
          xKey: "name",
          bars: [{ key: "tax", name: "مالیات", color: "#7c3aed" }],
        },
      };
    },
  },
  {
    slug: "customer-supplier",
    title: "گزارش تأمین‌کننده و مشتری",
    description: "مانده و گردش مشتریان و تأمین‌کنندگان",
    build(ctx) {
      const customerRows = customers
        .filter(
          (customer) =>
            customer.status === "active" &&
            matchLocation(customer.nearestLocationId, ctx.locationId),
        )
        .map((customer) => ({
          name: customer.name,
          type: "مشتری",
          turnover: customer.totalPurchase,
          balance: customer.balance,
          count: customer.orderCount,
        }));
      const supplierRows = suppliers
        .filter((supplier) => supplier.status === "active")
        .map((supplier) => ({
          name: supplier.companyName,
          type: "تأمین‌کننده",
          turnover: supplier.totalPurchase,
          balance: supplier.balance,
          count: supplier.purchaseCount,
        }));
      const rows = [...customerRows, ...supplierRows].sort(
        (a, b) => b.turnover - a.turnover,
      );
      return {
        kpis: [
          {
            title: "مشتریان",
            value: formatNumber(customerRows.length),
            icon: Users,
            accent: "teal",
          },
          {
            title: "تأمین‌کنندگان",
            value: formatNumber(supplierRows.length),
            icon: ShoppingBag,
            accent: "blue",
          },
          {
            title: "مانده مشتریان",
            value: formatMoney(
              customerRows.reduce((s, r) => s + r.balance, 0),
            ),
            icon: Wallet,
            accent: "amber",
          },
          {
            title: "مانده تأمین‌کنندگان",
            value: formatMoney(
              supplierRows.reduce((s, r) => s + r.balance, 0),
            ),
            icon: Receipt,
            accent: "slate",
          },
        ],
        columns: [
          { key: "name", label: "نام" },
          { key: "type", label: "نوع" },
          { key: "count", label: "تعداد سند", format: "number" },
          { key: "turnover", label: "گردش", format: "money" },
          { key: "balance", label: "مانده", format: "money" },
        ],
        rows: rows.slice(0, 30),
        chart: {
          type: "pie",
          title: "گردش مشتری در برابر تأمین‌کننده",
          data: [
            {
              name: "مشتریان",
              value: customerRows.reduce((s, r) => s + r.turnover, 0),
              color: "#0f766e",
            },
            {
              name: "تأمین‌کنندگان",
              value: supplierRows.reduce((s, r) => s + r.turnover, 0),
              color: "#d97706",
            },
          ],
        },
      };
    },
  },
  {
    slug: "customer-group",
    title: "گزارش گروه مشتری",
    description: "عملکرد گروه‌های مشتری آنلاین تحریر",
    showChannelFilter: true,
    build(ctx) {
      const saleRows = filterSales(ctx);
      const rows = customerGroups.map((group, index) => {
        const members = customers.filter((c) => c.groupId === group.id);
        const memberNames = new Set(members.map((m) => m.name));
        const groupSales = saleRows.filter((sale) =>
          memberNames.has(sale.customer),
        );
        const amount = groupSales.reduce((s, r) => s + r.amount, 0);
        return {
          group: group.name,
          members: members.length,
          invoices: groupSales.length,
          amount,
          color: COLORS[index % COLORS.length],
        };
      });
      const topGroup = [...rows].sort((a, b) => b.amount - a.amount)[0];
      return {
        kpis: [
          {
            title: "گروه‌ها",
            value: formatNumber(rows.length),
            icon: Users,
            accent: "teal",
          },
          {
            title: "بیشترین فروش",
            value: topGroup?.group ?? "—",
            icon: TrendingUp,
            accent: "blue",
          },
          {
            title: "جمع فروش گروه‌ها",
            value: formatMoney(rows.reduce((s, r) => s + r.amount, 0)),
            icon: CircleDollarSign,
            accent: "amber",
          },
          {
            title: "اعضا",
            value: formatNumber(rows.reduce((s, r) => s + r.members, 0)),
            icon: Users,
            accent: "slate",
          },
        ],
        columns: [
          { key: "group", label: "گروه" },
          { key: "members", label: "اعضا", format: "number" },
          { key: "invoices", label: "فاکتور", format: "number" },
          { key: "amount", label: "فروش", format: "money" },
        ],
        rows: rows.map(({ group, members, invoices, amount }) => ({
          group,
          members,
          invoices,
          amount,
        })),
        chart: {
          type: "bar",
          title: "فروش گروه‌ها",
          data: rows.map((row) => ({ name: row.group, amount: row.amount })),
          xKey: "name",
          bars: [{ key: "amount", name: "فروش", color: "#2563eb" }],
        },
      };
    },
  },
  {
    slug: "stock-report",
    title: "گزارش موجودی",
    description: "موجودی لحظه‌ای کالاها در همه محل‌ها",
    build(ctx) {
      const rows = products
        .filter((product) => product.status === "active")
        .flatMap((product) =>
          (Object.keys(product.stock) as LocationId[])
            .filter((loc) => matchLocation(loc, ctx.locationId))
            .filter((loc) => product.stock[loc] > 0)
            .map((loc) => ({
              name: product.name,
              sku: product.sku,
              location: getLocationName(loc),
              stock: product.stock[loc],
              minStock: product.minStock,
              value: product.stock[loc] * product.purchasePrice,
              low: product.stock[loc] < product.minStock ? "کم" : "عادی",
            })),
        )
        .sort((a, b) => a.stock - b.stock);

      const lowCount = rows.filter((row) => row.low === "کم").length;
      const value = rows.reduce((s, r) => s + r.value, 0);

      const byLocation = locations
        .filter((loc) => matchLocation(loc.id, ctx.locationId))
        .map((loc) => ({
          name: loc.name.replace("شعبه ", ""),
          value: products.reduce(
            (sum, product) =>
              sum + product.stock[loc.id] * product.purchasePrice,
            0,
          ),
        }));

      return {
        kpis: [
          {
            title: "ارزش موجودی",
            value: formatMoney(value),
            icon: Boxes,
            accent: "teal",
          },
          {
            title: "ردیف موجودی",
            value: formatNumber(rows.length),
            icon: Package,
            accent: "blue",
          },
          {
            title: "هشدار کمبود",
            value: formatNumber(lowCount),
            icon: ClipboardList,
            accent: "amber",
          },
          {
            title: "کالای فعال",
            value: formatNumber(
              products.filter((p) => p.status === "active").length,
            ),
            icon: Store,
            accent: "slate",
          },
        ],
        columns: [
          { key: "name", label: "کالا" },
          { key: "sku", label: "کد" },
          { key: "location", label: "محل" },
          { key: "stock", label: "موجودی", format: "number" },
          { key: "value", label: "ارزش", format: "money" },
          { key: "low", label: "وضعیت" },
        ],
        rows: rows.slice(0, 40),
        chart: {
          type: "bar",
          title: "ارزش موجودی per محل",
          data: byLocation,
          xKey: "name",
          bars: [{ key: "value", name: "ارزش", color: "#0f766e" }],
        },
      };
    },
  },
  {
    slug: "stock-adjustment-report",
    title: "گزارش تعدیل موجودی",
    description: "جمع کسری و اضافی به‌تفکیک محل و دلیل",
    build(ctx) {
      const rows = stockAdjustments.filter(
        (item) =>
          inDatePreset(item.date, ctx.datePreset) &&
          matchLocation(item.locationId, ctx.locationId),
      );
      const increase = rows
        .filter((item) => item.type === "increase")
        .reduce((s, r) => s + r.approximateValue, 0);
      const decrease = rows
        .filter((item) => item.type === "decrease")
        .reduce((s, r) => s + r.approximateValue, 0);

      return {
        kpis: [
          {
            title: "تعداد تعدیل",
            value: formatNumber(rows.length),
            icon: ClipboardList,
            accent: "teal",
          },
          {
            title: "جمع افزایش",
            value: formatMoney(increase),
            icon: TrendingUp,
            accent: "blue",
          },
          {
            title: "جمع کاهش",
            value: formatMoney(decrease),
            icon: ArrowLeftRight,
            accent: "rose",
          },
          {
            title: "خالص",
            value: formatMoney(increase - decrease),
            icon: Boxes,
            accent: "slate",
          },
        ],
        columns: [
          { key: "refNo", label: "مرجع" },
          { key: "location", label: "محل" },
          { key: "type", label: "نوع" },
          { key: "reason", label: "دلیل" },
          { key: "value", label: "مبلغ", format: "money" },
        ],
        rows: rows.map((item) => ({
          refNo: item.refNo,
          location: getLocationName(item.locationId),
          type: item.type === "increase" ? "افزایش" : "کاهش",
          reason: stockAdjustmentReasonLabels[item.reason],
          value: item.approximateValue,
        })),
        chart: {
          type: "pie",
          title: "افزایش در برابر کاهش",
          data: [
            { name: "افزایش", value: increase || 1, color: "#059669" },
            { name: "کاهش", value: decrease || 1, color: "#e11d48" },
          ],
        },
      };
    },
  },
  {
    slug: "trending-products",
    title: "کالاهای پرطرفدار",
    description: "محصولات پرفروش تحریر بر اساس گردش تقریبی",
    showChannelFilter: true,
    build(ctx) {
      const saleRows = filterSales(ctx);
      const totalSales = saleRows.reduce((s, r) => s + r.amount, 0);
      const rows = products
        .filter((product) => product.status === "active")
        .map((product, index) => {
          const share = Math.max(2, 14 - index) / 100;
          const amount = Math.round(totalSales * share);
          const qty = Math.max(
            1,
            Math.round(amount / Math.max(product.sellPrice, 1)),
          );
          return {
            name: product.name,
            sku: product.sku,
            qty,
            amount,
            stock: getProductTotalStock(product),
          };
        })
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 10);

      return {
        kpis: [
          {
            title: "Top کالا",
            value: rows[0]?.name.slice(0, 18) ?? "—",
            icon: TrendingUp,
            accent: "teal",
          },
          {
            title: "فروش Top ۱۰",
            value: formatMoney(rows.reduce((s, r) => s + r.amount, 0)),
            icon: CircleDollarSign,
            accent: "blue",
          },
          {
            title: "تعداد فروش",
            value: formatNumber(rows.reduce((s, r) => s + r.qty, 0)),
            icon: Package,
            accent: "amber",
          },
          {
            title: "میانگین رتبه",
            value: formatMoney(rows[0]?.amount ?? 0),
            icon: Store,
            accent: "slate",
          },
        ],
        columns: [
          { key: "name", label: "کالا" },
          { key: "sku", label: "کد" },
          { key: "qty", label: "تعداد", format: "number" },
          { key: "amount", label: "مبلغ", format: "money" },
          { key: "stock", label: "موجودی کل", format: "number" },
        ],
        rows,
        chart: {
          type: "bar",
          title: "۱۰ کالای پرطرفدار",
          data: rows.map((row) => ({
            name: row.name.slice(0, 10),
            amount: row.amount,
          })),
          xKey: "name",
          bars: [{ key: "amount", name: "فروش", color: "#d97706" }],
        },
      };
    },
  },
  {
    slug: "items-report",
    title: "گزارش کالاها",
    description: "گردش و وضعیت کالاها",
    build(ctx) {
      const rows = products
        .filter((product) => product.status === "active")
        .map((product) => {
          const stock =
            ctx.locationId === "all"
              ? getProductTotalStock(product)
              : product.stock[ctx.locationId];
          return {
            name: product.name,
            sku: product.sku,
            stock,
            purchase: product.purchasePrice,
            sell: product.sellPrice,
            margin: Math.round(
              ((product.sellPrice - product.purchasePrice) /
                product.sellPrice) *
                100,
            ),
          };
        })
        .sort((a, b) => b.stock - a.stock);

      return {
        kpis: [
          {
            title: "کالاها",
            value: formatNumber(rows.length),
            icon: Package,
            accent: "teal",
          },
          {
            title: "موجودی کل واحد",
            value: formatNumber(rows.reduce((s, r) => s + r.stock, 0)),
            icon: Boxes,
            accent: "blue",
          },
          {
            title: "میانگین حاشیه",
            value:
              formatNumber(
                Math.round(
                  rows.reduce((s, r) => s + r.margin, 0) /
                    Math.max(rows.length, 1),
                ),
              ) + "٪",
            icon: BadgePercent,
            accent: "amber",
          },
          {
            title: "ارزش فروش بالقوه",
            value: formatMoney(
              rows.reduce((s, r) => s + r.stock * r.sell, 0),
            ),
            icon: CircleDollarSign,
            accent: "slate",
          },
        ],
        columns: [
          { key: "name", label: "کالا" },
          { key: "sku", label: "کد" },
          { key: "stock", label: "موجودی", format: "number" },
          { key: "purchase", label: "خرید", format: "money" },
          { key: "sell", label: "فروش", format: "money" },
          { key: "margin", label: "حاشیه٪", format: "number" },
        ],
        rows,
        chart: {
          type: "bar",
          title: "موجودی کالاهای برتر",
          data: rows.slice(0, 8).map((row) => ({
            name: row.name.slice(0, 10),
            stock: row.stock,
          })),
          xKey: "name",
          bars: [{ key: "stock", name: "موجودی", color: "#64748b" }],
        },
      };
    },
  },
  {
    slug: "product-purchase-report",
    title: "گزارش خرید کالا",
    description: "جزئیات اقلام خرید از تأمین‌کنندگان",
    build(ctx) {
      const purchaseRows = filterPurchases(ctx);
      const lines = purchaseRows.flatMap((purchase) =>
        purchase.items.map((item) => ({
          refNo: purchase.refNo,
          supplier: purchase.supplier,
          location: getLocationName(purchase.locationId),
          product: item.productName,
          qty: item.quantity,
          amount: item.quantity * item.unitCost,
        })),
      );
      return {
        kpis: [
          {
            title: "اقلام",
            value: formatNumber(lines.length),
            icon: Package,
            accent: "teal",
          },
          {
            title: "جمع مبلغ",
            value: formatMoney(lines.reduce((s, r) => s + r.amount, 0)),
            icon: ShoppingBag,
            accent: "blue",
          },
          {
            title: "جمع تعداد",
            value: formatNumber(lines.reduce((s, r) => s + r.qty, 0)),
            icon: Boxes,
            accent: "amber",
          },
          {
            title: "فاکتور مرتبط",
            value: formatNumber(purchaseRows.length),
            icon: ClipboardList,
            accent: "slate",
          },
        ],
        columns: [
          { key: "refNo", label: "فاکتور" },
          { key: "supplier", label: "تأمین‌کننده" },
          { key: "product", label: "کالا" },
          { key: "location", label: "محل" },
          { key: "qty", label: "تعداد", format: "number" },
          { key: "amount", label: "مبلغ", format: "money" },
        ],
        rows: lines,
        chart: {
          type: "bar",
          title: "مبلغ اقلام خرید (نمونه)",
          data: lines.slice(0, 8).map((row) => ({
            name: row.product.slice(0, 10),
            amount: row.amount,
          })),
          xKey: "name",
          bars: [{ key: "amount", name: "مبلغ", color: "#2563eb" }],
        },
      };
    },
  },
  {
    slug: "product-sell-report",
    title: "گزارش فروش کالا",
    description: "جزئیات اقلام فروش تقریبی per کالا",
    showChannelFilter: true,
    build(ctx) {
      const saleRows = filterSales(ctx);
      const total = saleRows.reduce((s, r) => s + r.amount, 0);
      const rows = products.slice(0, 12).map((product, index) => {
        const share = Math.max(3, 16 - index) / 120;
        const amount = Math.round(total * share);
        return {
          product: product.name,
          sku: product.sku,
          qty: Math.max(1, Math.round(amount / product.sellPrice)),
          amount,
          channel:
            channelLabels[
              (["online", "instore", "wholesale"] as Channel[])[index % 3]
            ],
        };
      });
      return {
        kpis: [
          {
            title: "فروش تخصیص‌یافته",
            value: formatMoney(rows.reduce((s, r) => s + r.amount, 0)),
            icon: CircleDollarSign,
            accent: "teal",
          },
          {
            title: "تعداد واحد",
            value: formatNumber(rows.reduce((s, r) => s + r.qty, 0)),
            icon: Package,
            accent: "blue",
          },
          {
            title: "کالاها",
            value: formatNumber(rows.length),
            icon: Boxes,
            accent: "amber",
          },
          {
            title: "فاکتور مبنا",
            value: formatNumber(saleRows.length),
            icon: ClipboardList,
            accent: "slate",
          },
        ],
        columns: [
          { key: "product", label: "کالا" },
          { key: "sku", label: "کد" },
          { key: "channel", label: "کانال غالب" },
          { key: "qty", label: "تعداد", format: "number" },
          { key: "amount", label: "مبلغ", format: "money" },
        ],
        rows,
        chart: {
          type: "bar",
          title: "فروش کالا",
          data: rows.slice(0, 8).map((row) => ({
            name: row.product.slice(0, 10),
            amount: row.amount,
          })),
          xKey: "name",
          bars: [{ key: "amount", name: "فروش", color: "#0f766e" }],
        },
      };
    },
  },
  {
    slug: "product-sell-return-report",
    title: "گزارش مرجوعی فروش کالا",
    description: "مرجوعی فروش به‌تفکیک کالا و کانال",
    showChannelFilter: true,
    build(ctx) {
      const rows = saleReturns.filter(
        (item) =>
          inDatePreset(item.date, ctx.datePreset) &&
          matchLocation(item.locationId, ctx.locationId) &&
          matchChannel(item.channel, ctx.channel),
      );
      return {
        kpis: [
          {
            title: "تعداد مرجوعی",
            value: formatNumber(rows.length),
            icon: ArrowLeftRight,
            accent: "teal",
          },
          {
            title: "مبلغ مرجوعی",
            value: formatMoney(rows.reduce((s, r) => s + r.amount, 0)),
            icon: Wallet,
            accent: "rose",
          },
          {
            title: "اقلام",
            value: formatNumber(rows.reduce((s, r) => s + r.itemCount, 0)),
            icon: Package,
            accent: "amber",
          },
          {
            title: "تکمیل‌شده",
            value: formatNumber(
              rows.filter((item) => item.status === "completed").length,
            ),
            icon: ClipboardList,
            accent: "slate",
          },
        ],
        columns: [
          { key: "refNo", label: "مرجع" },
          { key: "invoice", label: "فاکتور" },
          { key: "customer", label: "مشتری" },
          { key: "channel", label: "کانال" },
          { key: "reason", label: "دلیل" },
          { key: "amount", label: "مبلغ", format: "money" },
        ],
        rows: rows.map((item) => ({
          refNo: item.refNo,
          invoice: item.saleInvoiceNo,
          customer: item.customer,
          channel: channelLabels[item.channel],
          reason: item.reason,
          amount: item.amount,
        })),
        chart: {
          type: "pie",
          title: "مرجوعی per کانال",
          data: (Object.keys(channelLabels) as Channel[]).map((channel) => ({
            name: channelLabels[channel],
            value: rows
              .filter((item) => item.channel === channel)
              .reduce((s, r) => s + r.amount, 0),
            color: channelColors[channel],
          })).filter((row) => row.value > 0),
        },
      };
    },
  },
  {
    slug: "purchase-payment-report",
    title: "گزارش پرداخت خرید",
    description: "پرداخت به تأمین‌کنندگان",
    build(ctx) {
      const rows = filterPurchases(ctx).map((purchase) => ({
        refNo: purchase.refNo,
        supplier: purchase.supplier,
        location: getLocationName(purchase.locationId),
        amount: purchase.amount,
        paid: purchase.paidAmount,
        remain: purchase.amount - purchase.paidAmount,
        method: purchase.paymentMethod,
      }));
      return {
        kpis: [
          {
            title: "پرداخت‌شده",
            value: formatMoney(rows.reduce((s, r) => s + r.paid, 0)),
            icon: Wallet,
            accent: "teal",
          },
          {
            title: "مانده پرداخت",
            value: formatMoney(rows.reduce((s, r) => s + r.remain, 0)),
            icon: Receipt,
            accent: "amber",
          },
          {
            title: "فاکتور",
            value: formatNumber(rows.length),
            icon: ClipboardList,
            accent: "blue",
          },
          {
            title: "میانگین پرداخت",
            value: formatMoney(
              rows.length
                ? rows.reduce((s, r) => s + r.paid, 0) / rows.length
                : 0,
            ),
            icon: CircleDollarSign,
            accent: "slate",
          },
        ],
        columns: [
          { key: "refNo", label: "فاکتور" },
          { key: "supplier", label: "تأمین‌کننده" },
          { key: "location", label: "محل" },
          { key: "amount", label: "مبلغ", format: "money" },
          { key: "paid", label: "پرداخت", format: "money" },
          { key: "remain", label: "مانده", format: "money" },
        ],
        rows,
        chart: {
          type: "bar",
          title: "پرداخت در برابر مانده",
          data: rows.slice(0, 8).map((row) => ({
            name: row.refNo.slice(-6),
            paid: row.paid,
            remain: row.remain,
          })),
          xKey: "name",
          bars: [
            { key: "paid", name: "پرداخت", color: "#0f766e" },
            { key: "remain", name: "مانده", color: "#d97706" },
          ],
        },
      };
    },
  },
  {
    slug: "sell-payment-report",
    title: "گزارش دریافت فروش",
    description: "دریافت از مشتری و درگاه آنلاین",
    showChannelFilter: true,
    build(ctx) {
      const rows = filterSales(ctx).map((sale) => ({
        invoice: sale.invoiceNo,
        customer: sale.customer,
        channel: channelLabels[sale.channel],
        location: getLocationName(sale.locationId),
        amount: sale.amount,
        status:
          sale.paymentStatus === "paid"
            ? "وصول‌شده"
            : sale.paymentStatus === "partial"
              ? "جزئی"
              : "نسیه/باز",
        received:
          sale.paymentStatus === "paid"
            ? sale.amount
            : sale.paymentStatus === "partial"
              ? Math.round(sale.amount * 0.5)
              : 0,
      }));
      const received = rows.reduce((s, r) => s + r.received, 0);
      return {
        kpis: [
          {
            title: "دریافت‌شده",
            value: formatMoney(received),
            icon: Wallet,
            accent: "teal",
          },
          {
            title: "مبلغ فاکتورها",
            value: formatMoney(rows.reduce((s, r) => s + r.amount, 0)),
            icon: CircleDollarSign,
            accent: "blue",
          },
          {
            title: "مانده دریافت",
            value: formatMoney(
              rows.reduce((s, r) => s + (r.amount - r.received), 0),
            ),
            icon: Receipt,
            accent: "amber",
          },
          {
            title: "تعداد",
            value: formatNumber(rows.length),
            icon: ClipboardList,
            accent: "slate",
          },
        ],
        columns: [
          { key: "invoice", label: "فاکتور" },
          { key: "customer", label: "مشتری" },
          { key: "channel", label: "کانال" },
          { key: "location", label: "محل" },
          { key: "amount", label: "مبلغ", format: "money" },
          { key: "received", label: "دریافت", format: "money" },
          { key: "status", label: "وضعیت" },
        ],
        rows,
        chart: {
          type: "pie",
          title: "دریافت per کانال",
          data: (Object.keys(channelLabels) as Channel[]).map((channel) => ({
            name: channelLabels[channel],
            value: rows
              .filter((row) => row.channel === channelLabels[channel])
              .reduce((s, r) => s + r.received, 0),
            color: channelColors[channel],
          })).filter((row) => row.value > 0),
        },
      };
    },
  },
  {
    slug: "expense-report",
    title: "گزارش هزینه",
    description: "هزینه per دسته و شعبه",
    build(ctx) {
      const rows = filterExpenses(ctx);
      const byCategory = expenseCategories
        .map((category) => {
          const items = rows.filter((item) => item.categoryId === category.id);
          return {
            category: category.name,
            count: items.length,
            amount: items.reduce((s, r) => s + r.amount, 0),
          };
        })
        .filter((row) => row.count > 0);

      return {
        kpis: [
          {
            title: "جمع هزینه",
            value: formatMoney(rows.reduce((s, r) => s + r.amount, 0)),
            icon: Receipt,
            accent: "teal",
          },
          {
            title: "تعداد سند",
            value: formatNumber(rows.length),
            icon: ClipboardList,
            accent: "blue",
          },
          {
            title: "دسته‌های فعال",
            value: formatNumber(byCategory.length),
            icon: Boxes,
            accent: "amber",
          },
          {
            title: "بیشترین دسته",
            value:
              [...byCategory].sort((a, b) => b.amount - a.amount)[0]?.category ??
              "—",
            icon: TrendingUp,
            accent: "slate",
          },
        ],
        columns: [
          { key: "refNo", label: "مرجع" },
          { key: "title", label: "عنوان" },
          { key: "category", label: "دسته" },
          { key: "location", label: "محل" },
          { key: "amount", label: "مبلغ", format: "money" },
        ],
        rows: rows.map((item) => ({
          refNo: item.refNo,
          title: item.title,
          category: getExpenseCategoryName(item.categoryId),
          location: getLocationName(item.locationId),
          amount: item.amount,
        })),
        chart: {
          type: "bar",
          title: "هزینه per دسته",
          data: byCategory.map((row) => ({
            name: row.category.slice(0, 12),
            amount: row.amount,
          })),
          xKey: "name",
          bars: [{ key: "amount", name: "هزینه", color: "#e11d48" }],
        },
      };
    },
  },
  {
    slug: "register-report",
    title: "گزارش صندوق",
    description: "عملکرد نشست‌های POS شعب",
    build(ctx) {
      const rows = posSessions.filter(
        (session) =>
          inDatePreset(session.openedAt, ctx.datePreset) &&
          matchLocation(session.locationId, ctx.locationId),
      );
      const totalSales = rows.reduce(
        (s, r) => s + r.cashSales + r.cardSales + r.otherSales,
        0,
      );
      return {
        kpis: [
          {
            title: "نشست‌ها",
            value: formatNumber(rows.length),
            icon: Store,
            accent: "teal",
          },
          {
            title: "فروش صندوق",
            value: formatMoney(totalSales),
            icon: CircleDollarSign,
            accent: "blue",
          },
          {
            title: "نقد",
            value: formatMoney(rows.reduce((s, r) => s + r.cashSales, 0)),
            icon: Wallet,
            accent: "amber",
          },
          {
            title: "کارت",
            value: formatMoney(rows.reduce((s, r) => s + r.cardSales, 0)),
            icon: BadgePercent,
            accent: "slate",
          },
        ],
        columns: [
          { key: "location", label: "شعبه" },
          { key: "cashier", label: "صندوق‌دار" },
          { key: "invoices", label: "فاکتور", format: "number" },
          { key: "cash", label: "نقد", format: "money" },
          { key: "card", label: "کارت", format: "money" },
          { key: "total", label: "جمع", format: "money" },
          { key: "status", label: "وضعیت" },
        ],
        rows: rows.map((session) => ({
          location: getLocationName(session.locationId),
          cashier: session.cashier,
          invoices: session.invoiceCount,
          cash: session.cashSales,
          card: session.cardSales,
          total: session.cashSales + session.cardSales + session.otherSales,
          status: session.status === "open" ? "باز" : "بسته",
        })),
        chart: {
          type: "bar",
          title: "فروش نشست‌ها",
          data: rows.map((session) => ({
            name: getLocationName(session.locationId).replace("شعبه ", ""),
            total: session.cashSales + session.cardSales + session.otherSales,
          })),
          xKey: "name",
          bars: [{ key: "total", name: "فروش", color: "#0f766e" }],
        },
      };
    },
  },
  {
    slug: "sales-representative",
    title: "گزارش نماینده فروش",
    description: "کمیسیون و فروش نمایندگان",
    showChannelFilter: true,
    build(ctx) {
      const saleRows = filterSales(ctx);
      const total = saleRows.reduce((s, r) => s + r.amount, 0);
      const rows = salesAgents
        .filter(
          (agent) =>
            matchLocation(agent.locationId, ctx.locationId) &&
            matchChannel(agent.channel, ctx.channel),
        )
        .map((agent, index) => {
          const share = [0.35, 0.25, 0.2, 0.2][index] ?? 0.1;
          const amount = Math.round(total * share);
          const commission = Math.round((amount * agent.rate) / 100);
          return {
            name: agent.name,
            channel: channelLabels[agent.channel],
            location: getLocationName(agent.locationId),
            amount,
            rate: agent.rate,
            commission,
          };
        });
      return {
        kpis: [
          {
            title: "نمایندگان",
            value: formatNumber(rows.length),
            icon: Users,
            accent: "teal",
          },
          {
            title: "فروش منتسب",
            value: formatMoney(rows.reduce((s, r) => s + r.amount, 0)),
            icon: TrendingUp,
            accent: "blue",
          },
          {
            title: "جمع کمیسیون",
            value: formatMoney(rows.reduce((s, r) => s + r.commission, 0)),
            icon: Wallet,
            accent: "amber",
          },
          {
            title: "میانگین نرخ",
            value:
              formatNumber(
                Math.round(
                  rows.reduce((s, r) => s + r.rate, 0) / Math.max(rows.length, 1),
                ),
              ) + "٪",
            icon: BadgePercent,
            accent: "slate",
          },
        ],
        columns: [
          { key: "name", label: "نماینده" },
          { key: "channel", label: "کانال" },
          { key: "location", label: "محل" },
          { key: "amount", label: "فروش", format: "money" },
          { key: "rate", label: "نرخ٪", format: "number" },
          { key: "commission", label: "کمیسیون", format: "money" },
        ],
        rows,
        chart: {
          type: "bar",
          title: "کمیسیون نمایندگان",
          data: rows.map((row) => ({
            name: row.name.split(" ")[0] ?? row.name,
            commission: row.commission,
          })),
          xKey: "name",
          bars: [{ key: "commission", name: "کمیسیون", color: "#2563eb" }],
        },
      };
    },
  },
  {
    slug: "activity-log",
    title: "گزارش فعالیت",
    description: "لاگ اقدامات کاربران در سیستم",
    showChannelFilter: true,
    build(ctx) {
      const rows = activities.filter(
        (item) =>
          inDatePreset(item.at, ctx.datePreset) &&
          matchLocation(item.locationId, ctx.locationId) &&
          matchChannel(item.channel, ctx.channel),
      );
      return {
        kpis: [
          {
            title: "رویدادها",
            value: formatNumber(rows.length),
            icon: Activity,
            accent: "teal",
          },
          {
            title: "کاربران یکتا",
            value: formatNumber(new Set(rows.map((r) => r.user)).size),
            icon: Users,
            accent: "blue",
          },
          {
            title: "با کانال",
            value: formatNumber(rows.filter((r) => r.channel).length),
            icon: Store,
            accent: "amber",
          },
          {
            title: "آخرین اقدام",
            value: rows[0]?.action ?? "—",
            icon: ClipboardList,
            accent: "slate",
          },
        ],
        columns: [
          { key: "user", label: "کاربر" },
          { key: "action", label: "اقدام" },
          { key: "entity", label: "موجودیت" },
          { key: "location", label: "محل" },
          { key: "channel", label: "کانال" },
        ],
        rows: rows.map((item) => ({
          user: item.user,
          action: item.action,
          entity: item.entity,
          location: item.locationId
            ? getLocationName(item.locationId)
            : "—",
          channel: item.channel ? channelLabels[item.channel] : "—",
        })),
      };
    },
  },
];

export const reportMap = Object.fromEntries(
  reportDefinitions.map((report) => [report.slug, report]),
) as Record<string, ReportDefinition>;

export const reportSlugs = reportDefinitions.map((report) => report.slug);
