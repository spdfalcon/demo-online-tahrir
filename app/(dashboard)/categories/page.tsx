"use client";

import { CatalogManager } from "@/components/products/catalog-manager";
import { categories } from "@/lib/data/catalog";
import { products } from "@/lib/data/products";
import { formatNumber } from "@/lib/utils/format";

export default function CategoriesPage() {
  const rows = categories.map((item) => ({
    ...item,
    productCount: products.filter((p) => p.categoryId === item.id).length,
  }));

  return (
    <CatalogManager
      title="دسته‌ها"
      description="دسته‌بندی کالاهای لوازم تحریر"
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
          key: "productCount",
          label: "تعداد کالا",
          render: (row) => formatNumber(Number(row.productCount ?? 0)),
        },
      ]}
    />
  );
}
