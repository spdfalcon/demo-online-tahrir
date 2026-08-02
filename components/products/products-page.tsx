"use client";

import { useMemo, useState } from "react";
import { Eye, Plus, Search, Tags } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { ProductThumb } from "@/components/products/product-thumb";
import {
  brandMap,
  brands,
  categories,
  categoryMap,
  unitMap,
  priceGroupMap,
  warrantyMap,
} from "@/lib/data/catalog";
import { getProductTotalStock, products } from "@/lib/data/products";
import { getLocationName, locations } from "@/lib/data/locations";
import type { LocationId, Product } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import { formatMoney, formatNumber, toPersianDigits } from "@/lib/utils/format";
import { AlertTriangle, Boxes, Package, Warehouse } from "lucide-react";

export function ProductsPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [brandId, setBrandId] = useState("all");
  const [categoryId, setCategoryId] = useState("all");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("active");
  const [lowOnly, setLowOnly] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      if (brandId !== "all" && product.brandId !== brandId) return false;
      if (categoryId !== "all" && product.categoryId !== categoryId) return false;
      if (status !== "all" && product.status !== status) return false;

      const total = getProductTotalStock(product);
      const locationStock =
        locationId === "all" ? total : product.stock[locationId];
      const isLow =
        locationId === "all"
          ? total < product.minStock
          : locationStock < product.minStock;
      if (lowOnly && !isLow) return false;

      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        product.barcode.includes(q) ||
        brandMap[product.brandId]?.name.includes(query)
      );
    });
  }, [query, brandId, categoryId, status, lowOnly, locationId]);

  const stats = useMemo(() => {
    const active = filtered.filter((p) => p.status === "active").length;
    const low = filtered.filter((p) => {
      const total = getProductTotalStock(p);
      const value = locationId === "all" ? total : p.stock[locationId];
      return value < p.minStock;
    }).length;
    const stockValue = filtered.reduce((sum, p) => {
      const qty =
        locationId === "all" ? getProductTotalStock(p) : p.stock[locationId];
      return sum + qty * p.purchasePrice;
    }, 0);
    return { count: filtered.length, active, low, stockValue };
  }, [filtered, locationId]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="کالاها"
        description="کاتالوگ لوازم تحریر با موجودی به‌تفکیک شعبه و فروشگاه آنلاین"
        actions={
          <>
            <HeaderButton href="/update-product-price" variant="secondary">
              بروزرسانی قیمت
            </HeaderButton>
            <HeaderButton href="/labels" variant="secondary">
              <Tags className="ml-1.5 size-4" />
              چاپ برچسب
            </HeaderButton>
            <HeaderButton href="/products/create">
              <Plus className="ml-1.5 size-4" />
              افزودن کالا
            </HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="تعداد کالا"
          value={formatNumber(stats.count)}
          icon={Package}
          accent="teal"
        />
        <StatCard
          title="فعال"
          value={formatNumber(stats.active)}
          icon={Boxes}
          accent="blue"
        />
        <StatCard
          title="موجودی کم"
          value={formatNumber(stats.low)}
          hint="زیر حداقل"
          icon={AlertTriangle}
          accent="rose"
        />
        <StatCard
          title="ارزش موجودی (خرید)"
          value={formatMoney(stats.stockValue)}
          icon={Warehouse}
          accent="amber"
        />
      </div>

      <Panel title="فهرست کالاها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو نام، SKU یا بارکد..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه دسته‌ها</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه برندها</option>
            {brands.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as "all" | "active" | "inactive")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="inactive">غیرفعال</option>
          </select>
          <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={lowOnly}
              onChange={(e) => setLowOnly(e.target.checked)}
              className="rounded border-slate-300 text-teal-700"
            />
            فقط موجودی کم
          </label>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کالا</th>
                <th className="px-3 py-2.5 text-right font-medium">SKU / بارکد</th>
                <th className="px-3 py-2.5 text-right font-medium">برند</th>
                <th className="px-3 py-2.5 text-right font-medium">دسته</th>
                <th className="px-3 py-2.5 text-right font-medium">موجودی</th>
                <th className="px-3 py-2.5 text-right font-medium">خرید</th>
                <th className="px-3 py-2.5 text-right font-medium">فروش</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((product) => {
                const total = getProductTotalStock(product);
                const shown =
                  locationId === "all" ? total : product.stock[locationId];
                const isLow = shown < product.minStock;
                return (
                  <tr key={product.id} className="hover:bg-slate-50/80">
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <ProductThumb product={product} />
                        <div>
                          <div className="font-medium text-slate-800">
                            {product.name}
                          </div>
                          {product.variationLabel && (
                            <div className="text-xs text-slate-500">
                              {product.variationLabel}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-mono text-xs text-slate-700">
                        {product.sku}
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">
                        {toPersianDigits(product.barcode)}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {brandMap[product.brandId]?.name}
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge variant="muted">
                        {categoryMap[product.categoryId]?.name}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5">
                      <div
                        className={
                          isLow
                            ? "font-semibold tabular-nums text-rose-700"
                            : "tabular-nums text-slate-800"
                        }
                      >
                        {formatNumber(shown)}
                        {locationId === "all" && (
                          <span className="mr-1 text-xs font-normal text-slate-400">
                            کل
                          </span>
                        )}
                      </div>
                      <StockMini stock={product.stock} />
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-700">
                      {formatMoney(product.purchasePrice, false)}
                    </td>
                    <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                      {formatMoney(product.sellPrice, false)}
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge
                        variant={
                          product.status === "active" ? "success" : "muted"
                        }
                      >
                        {product.status === "active" ? "فعال" : "غیرفعال"}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => setSelected(product)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
                      >
                        <Eye className="size-3.5" />
                        جزئیات
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    با فیلتر فعلی کالایی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          نمایش {formatNumber(filtered.length)} کالا
          {locationId !== "all" &&
            ` · موجودی بر اساس ${getLocationName(locationId)}`}
        </p>
      </Panel>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="جزئیات کالا"
        className="max-w-xl"
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <ProductThumb product={selected} className="size-12 text-sm" />
              <div>
                <p className="font-semibold text-slate-900">{selected.name}</p>
                <p className="text-xs text-slate-500">{selected.sku}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Info label="برند" value={brandMap[selected.brandId]?.name} />
              <Info
                label="دسته"
                value={categoryMap[selected.categoryId]?.name}
              />
              <Info label="واحد" value={unitMap[selected.unitId]?.name} />
              <Info
                label="گروه قیمت"
                value={priceGroupMap[selected.priceGroupId]?.name}
              />
              <Info
                label="قیمت خرید"
                value={formatMoney(selected.purchasePrice)}
              />
              <Info label="قیمت فروش" value={formatMoney(selected.sellPrice)} />
              <Info
                label="مالیات"
                value={`٪${formatNumber(selected.taxPercent)}`}
              />
              <Info
                label="گارانتی"
                value={
                  selected.warrantyId
                    ? warrantyMap[selected.warrantyId]?.name
                    : "—"
                }
              />
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-slate-500">
                موجودی به‌تفکیک محل
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {locations.map((location) => (
                  <div
                    key={location.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
                  >
                    <span className="text-slate-600">{location.name}</span>
                    <span className="font-semibold tabular-nums text-slate-800">
                      {formatNumber(selected.stock[location.id])}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            {selected.onlineDescription && (
              <p className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-slate-600">
                {selected.onlineDescription}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function StockMini({ stock }: { stock: Product["stock"] }) {
  const short: Array<[LocationId, string]> = [
    ["LOC-ON", "آنلاین"],
    ["LOC-VN", "ونک"],
    ["LOC-EK", "اکباتان"],
    ["LOC-SH", "شریعتی"],
  ];
  return (
    <div className="mt-1 flex flex-wrap gap-1">
      {short.map(([id, label]) => (
        <span
          key={id}
          className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500"
          title={getLocationName(id)}
        >
          {label}:{formatNumber(stock[id])}
        </span>
      ))}
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-lg border border-slate-100 px-3 py-2">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 font-medium text-slate-800">{value ?? "—"}</p>
    </div>
  );
}
