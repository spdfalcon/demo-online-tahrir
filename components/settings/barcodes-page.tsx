"use client";

import { Barcode } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { barcodeSettings } from "@/lib/data/settings";
import { formatNumber } from "@/lib/utils/format";

export function BarcodesPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="تنظیمات بارکد"
        description="قالب‌های برچسب قفسه، قیمت و QR کالا"
      />

      <StatCard
        title="قالب فعال"
        value={formatNumber(
          barcodeSettings.filter((item) => item.status === "active").length,
        )}
        icon={Barcode}
        accent="teal"
      />

      <div className="grid gap-4 md:grid-cols-3">
        {barcodeSettings.map((item) => (
          <Panel
            key={item.id}
            title={item.name}
            action={
              <Badge variant={item.status === "active" ? "success" : "muted"}>
                {item.status === "active" ? "فعال" : "غیرفعال"}
              </Badge>
            }
          >
            <dl className="space-y-2 text-sm">
              <Row label="فرمت" value={item.format} />
              <Row
                label="ابعاد"
                value={`${formatNumber(item.widthMm)}×${formatNumber(item.heightMm)} mm`}
              />
              <Row label="نمایش قیمت" value={item.showPrice ? "بله" : "خیر"} />
              <Row label="نمایش نام" value={item.showName ? "بله" : "خیر"} />
            </dl>
            <div className="mt-4 flex h-24 items-center justify-center rounded-lg border border-slate-100 bg-white">
              <div className="space-y-1 text-center">
                {item.showName && (
                  <p className="text-[10px] text-slate-500">خودکار پارسیکار</p>
                )}
                <div className="mx-auto h-8 w-28 bg-[repeating-linear-gradient(90deg,#0f172a_0_2px,transparent_2px_4px)]" />
                <p className="font-mono text-[10px] text-slate-600">
                  6262001001001
                </p>
                {item.showPrice && (
                  <p className="text-xs font-semibold text-slate-800">۳۲٬۰۰۰</p>
                )}
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-800">{value}</dd>
    </div>
  );
}
