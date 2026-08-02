"use client";

import { CatalogManager } from "@/components/products/catalog-manager";
import { brands } from "@/lib/data/catalog";
import { products } from "@/lib/data/products";
import { formatNumber } from "@/lib/utils/format";

export default function BrandsPage() {
  const rows = brands.map((item) => ({
    ...item,
    productCount: products.filter((p) => p.brandId === item.id).length,
  }));

  return (
    <CatalogManager
      title="برندها"
      description="برندهای تأمین‌کننده و وارداتی نوشت‌افزار"
      createLabel="افزودن برند"
      rows={rows}
      searchKeys={["name", "country"]}
      columns={[
        {
          key: "name",
          label: "برند",
          render: (row) => (
            <span className="font-medium text-slate-800">{String(row.name)}</span>
          ),
        },
        {
          key: "country",
          label: "کشور",
          render: (row) => String(row.country ?? "—"),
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
