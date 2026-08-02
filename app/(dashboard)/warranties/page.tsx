"use client";

import { CatalogManager } from "@/components/products/catalog-manager";
import { warranties } from "@/lib/data/catalog";
import { formatNumber } from "@/lib/utils/format";

export default function WarrantiesPage() {
  return (
    <CatalogManager
      title="گارانتی"
      description="تعریف دوره‌های گارانتی و تعویض کالا"
      createLabel="افزودن گارانتی"
      rows={warranties}
      searchKeys={["name", "description"]}
      columns={[
        {
          key: "name",
          label: "عنوان",
          render: (row) => (
            <span className="font-medium text-slate-800">{String(row.name)}</span>
          ),
        },
        {
          key: "durationMonths",
          label: "مدت (ماه)",
          render: (row) => formatNumber(Number(row.durationMonths ?? 0)),
        },
        {
          key: "description",
          label: "توضیح",
          render: (row) => String(row.description ?? "—"),
        },
      ]}
    />
  );
}
