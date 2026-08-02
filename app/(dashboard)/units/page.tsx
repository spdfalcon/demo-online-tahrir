"use client";

import { CatalogManager } from "@/components/products/catalog-manager";
import { units } from "@/lib/data/catalog";
import { Badge } from "@/components/ui/badge";

export default function UnitsPage() {
  return (
    <CatalogManager
      title="واحدها"
      description="واحدهای شمارش و بسته‌بندی کالا"
      createLabel="افزودن واحد"
      rows={units}
      searchKeys={["name", "shortName"]}
      columns={[
        {
          key: "name",
          label: "نام",
          render: (row) => (
            <span className="font-medium text-slate-800">{String(row.name)}</span>
          ),
        },
        {
          key: "shortName",
          label: "نام کوتاه",
          render: (row) => <Badge variant="muted">{String(row.shortName)}</Badge>,
        },
        {
          key: "allowDecimal",
          label: "اعشار",
          render: (row) => (row.allowDecimal ? "مجاز" : "غیرمجاز"),
        },
      ]}
    />
  );
}
