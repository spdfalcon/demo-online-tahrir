"use client";

import { CatalogManager } from "@/components/products/catalog-manager";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { sellingPriceGroups } from "@/lib/data/catalog";
import type { Channel } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";

export default function SellingPriceGroupPage() {
  return (
    <CatalogManager
      title="گروه قیمت فروش"
      description="خرده، عمده، سازمانی و جشنواره بازگشت به مدرسه"
      createLabel="افزودن گروه قیمت"
      rows={sellingPriceGroups}
      searchKeys={["name", "description"]}
      columns={[
        {
          key: "name",
          label: "گروه",
          render: (row) => (
            <div>
              <div className="font-medium text-slate-800">{String(row.name)}</div>
              <div className="text-xs text-slate-500">
                {String(row.description ?? "")}
              </div>
            </div>
          ),
        },
        {
          key: "channel",
          label: "کانال هدف",
          render: (row) => <ChannelBadge channel={row.channel as Channel} />,
        },
        {
          key: "marginPercent",
          label: "حاشیه ٪",
          render: (row) => `٪${formatNumber(Number(row.marginPercent ?? 0))}`,
        },
      ]}
    />
  );
}
