"use client";

import { Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import { printerSettings } from "@/lib/data/settings";
import { formatNumber } from "@/lib/utils/format";

const typeLabels = {
  thermal: "حرارتی",
  laser: "لیزر",
  label: "برچسب",
} as const;

const connectionLabels = {
  usb: "USB",
  network: "شبکه",
  bluetooth: "بلوتوث",
} as const;

export function PrintersPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="تنظیمات چاپگر"
        description="چاپگر حرارتی صندوق هر شعبه و چاپگرهای انبار"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="چاپگرها"
          value={formatNumber(printerSettings.length)}
          icon={Printer}
          accent="teal"
        />
        <StatCard
          title="فعال"
          value={formatNumber(
            printerSettings.filter((p) => p.status === "active").length,
          )}
          icon={Printer}
          accent="blue"
        />
        <StatCard
          title="حرارتی صندوق"
          value={formatNumber(
            printerSettings.filter((p) => p.type === "thermal").length,
          )}
          icon={Printer}
          accent="amber"
        />
      </div>

      <Panel title="فهرست چاپگرها" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">نام</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">نوع</th>
                <th className="px-3 py-2.5 text-right font-medium">اتصال</th>
                <th className="px-3 py-2.5 text-right font-medium">عرض کاغذ</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {printerSettings.map((printer) => (
                <tr key={printer.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {printer.name}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(printer.locationId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {typeLabels[printer.type]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {connectionLabels[printer.connection]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {printer.paperWidth}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={
                        printer.status === "active" ? "success" : "muted"
                      }
                    >
                      {printer.status === "active" ? "فعال" : "غیرفعال"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
