"use client";

import { useState } from "react";
import { MapPin, Plus, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import { businessLocations } from "@/lib/data/settings";
import type { BusinessLocationDetail } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";

const typeLabels = {
  warehouse: "انبار",
  online: "آنلاین",
  store: "فروشگاه",
} as const;

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function BusinessLocationsPage() {
  const [rows, setRows] = useState(businessLocations);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BusinessLocationDetail | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const active = rows.filter((row) => row.isActive).length;

  return (
    <div className="space-y-4">
      <PageHeader
        title="محل‌های کسب‌وکار"
        description="۵ لوکیشن آنلاین تحریر با آدرس، تلفن و انبار پیش‌فرض"
        actions={
          <HeaderButton
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus className="ml-1.5 size-4" />
            افزودن محل
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="کل محل‌ها"
          value={formatNumber(rows.length)}
          icon={MapPin}
          accent="teal"
        />
        <StatCard
          title="فعال"
          value={formatNumber(active)}
          icon={Store}
          accent="blue"
        />
        <StatCard
          title="فروشگاه فیزیکی"
          value={formatNumber(rows.filter((r) => r.type === "store").length)}
          icon={Store}
          accent="amber"
        />
      </div>

      <Panel title="فهرست محل‌ها" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">نام</th>
                <th className="px-3 py-2.5 text-right font-medium">نوع</th>
                <th className="px-3 py-2.5 text-right font-medium">شهر</th>
                <th className="px-3 py-2.5 text-right font-medium">آدرس</th>
                <th className="px-3 py-2.5 text-right font-medium">تلفن</th>
                <th className="px-3 py-2.5 text-right font-medium">انبار پیش‌فرض</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((location) => (
                <tr key={location.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {location.name}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {typeLabels[location.type]}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{location.city}</td>
                  <td className="max-w-xs px-3 py-2.5 text-slate-600">
                    {location.address}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-600">
                    {location.phone}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(location.defaultWarehouseId)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={location.isActive ? "success" : "muted"}>
                      {location.isActive ? "فعال" : "غیرفعال"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      className="text-xs font-medium text-teal-700 hover:underline"
                      onClick={() => {
                        setEditing(location);
                        setOpen(true);
                      }}
                    >
                      ویرایش
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "ویرایش محل" : "افزودن محل"}
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const name = String(data.get("name") ?? "");
            const address = String(data.get("address") ?? "");
            const phone = String(data.get("phone") ?? "");
            if (editing) {
              setRows((prev) =>
                prev.map((row) =>
                  row.id === editing.id
                    ? { ...row, name, address, phone }
                    : row,
                ),
              );
            }
            setToast("محل کسب‌وکار ذخیره شد (دمو)");
            setOpen(false);
            window.setTimeout(() => setToast(null), 2200);
          }}
        >
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">نام</span>
            <input
              name="name"
              className={field}
              defaultValue={editing?.name ?? ""}
              required
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">آدرس</span>
            <input
              name="address"
              className={field}
              defaultValue={editing?.address ?? ""}
              required
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">تلفن</span>
            <input
              name="phone"
              className={field}
              defaultValue={editing?.phone ?? ""}
              required
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <HeaderButton
              variant="secondary"
              type="button"
              onClick={() => setOpen(false)}
            >
              انصراف
            </HeaderButton>
            <HeaderButton type="submit">ذخیره</HeaderButton>
          </div>
        </form>
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
