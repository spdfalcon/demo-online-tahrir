"use client";

import { CatalogManager } from "@/components/products/catalog-manager";
import { expenseCategories, expenses } from "@/lib/data/expenses";
import { formatMoney, formatNumber } from "@/lib/utils/format";

export default function ExpenseCategoriesPage() {
  const rows = expenseCategories.map((category) => {
    const related = expenses.filter(
      (expense) =>
        expense.categoryId === category.id &&
        expense.paymentStatus !== "cancelled",
    );
    return {
      ...category,
      expenseCount: related.length,
      totalAmount: related.reduce((sum, item) => sum + item.amount, 0),
    };
  });

  return (
    <CatalogManager
      title="دسته‌های هزینه"
      description="دسته‌بندی هزینه‌های عملیاتی آنلاین تحریر"
      createLabel="افزودن دسته"
      rows={rows}
      searchKeys={["name", "description"]}
      columns={[
        {
          key: "name",
          label: "نام",
          render: (row) => (
            <span className="font-medium text-slate-800">{String(row.name)}</span>
          ),
        },
        {
          key: "description",
          label: "توضیح",
          render: (row) => String(row.description ?? "—"),
        },
        {
          key: "expenseCount",
          label: "تعداد سند",
          render: (row) => formatNumber(Number(row.expenseCount ?? 0)),
        },
        {
          key: "totalAmount",
          label: "جمع مبلغ",
          render: (row) => formatMoney(Number(row.totalAmount ?? 0), false),
        },
      ]}
    />
  );
}
