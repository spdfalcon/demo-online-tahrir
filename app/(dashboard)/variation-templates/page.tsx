"use client";

import { CatalogManager } from "@/components/products/catalog-manager";
import { variationTemplates } from "@/lib/data/catalog";
import { Badge } from "@/components/ui/badge";
import { formatNumber } from "@/lib/utils/format";

export default function VariationTemplatesPage() {
  const rows = variationTemplates.map((item) => ({
    ...item,
    valuesText: item.values.join("، "),
    valueCount: item.values.length,
  }));

  return (
    <CatalogManager
      title="تنوع‌ها"
      description="قالب‌های تنوع مثل رنگ، سایز دفتر و نوک خودکار"
      createLabel="افزودن قالب تنوع"
      rows={rows}
      searchKeys={["name", "valuesText"]}
      columns={[
        {
          key: "name",
          label: "قالب",
          render: (row) => (
            <span className="font-medium text-slate-800">{String(row.name)}</span>
          ),
        },
        {
          key: "values",
          label: "مقادیر",
          render: (row) => (
            <div className="flex flex-wrap gap-1">
              {String(row.valuesText)
                .split("، ")
                .map((value) => (
                  <Badge key={value} variant="muted">
                    {value}
                  </Badge>
                ))}
            </div>
          ),
        },
        {
          key: "valueCount",
          label: "تعداد",
          render: (row) => formatNumber(Number(row.valueCount ?? 0)),
        },
      ]}
    />
  );
}
