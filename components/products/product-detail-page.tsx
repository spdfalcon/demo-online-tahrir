"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Barcode,
  Boxes,
  Package,
  Tag,
  TrendingUp,
  Warehouse,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/panel";
import { ProductThumb } from "@/components/products/product-thumb";
import { StatCard } from "@/components/ui/stat-card";
import { brands, categories, units } from "@/lib/data/catalog";
import { locations, getLocationName } from "@/lib/data/locations";
import { getSaleLines } from "@/lib/data/sale-lines";
import { useDemoStore } from "@/lib/demo/store";
import { useToast } from "@/lib/demo/toast";
import type { LocationId } from "@/lib/types";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export function ProductDetailPage({ productId }: { productId: string }) {
  const store = useDemoStore();
  const toast = useToast();
  const [adjustLocation, setAdjustLocation] = useState<LocationId>("LOC-VN");
  const [adjustQty, setAdjustQty] = useState(10);

  const product = useMemo(
    () =>
      store.products.find(
        (item) => item.id === productId || item.sku === productId,
      ),
    [store.products, productId],
  );

  const salesOfProduct = useMemo(() => {
    if (!product) return [];
    return store.sales
      .slice(0, 80)
      .map((sale) => {
        const line = getSaleLines(sale, store.products).find(
          (item) => item.productId === product.id,
        );
        return line ? { sale, line } : null;
      })
      .filter(Boolean)
      .slice(0, 12) as { sale: (typeof store.sales)[number]; line: ReturnType<typeof getSaleLines>[number] }[];
  }, [product, store]);

  if (!product) {
    return (
      <div className="space-y-4">
        <Link
          href="/products"
          className="inline-flex items-center gap-1 text-sm text-teal-700"
        >
          <ArrowRight className="size-4" />
          بازگشت به کالاها
        </Link>
        <EmptyState
          title="کالا پیدا نشد"
          description="ممکن است دادهٔ دمو بازنشانی شده باشد."
        />
      </div>
    );
  }

  const totalStock = locations.reduce(
    (sum, location) => sum + (product.stock[location.id] ?? 0),
    0,
  );
  const stockValue = totalStock * product.purchasePrice;
  const margin =
    product.sellPrice > 0
      ? ((product.sellPrice - product.purchasePrice) / product.sellPrice) * 100
      : 0;
  const low = totalStock < product.minStock;

  const brand = brands.find((item) => item.id === product.brandId);
  const category = categories.find((item) => item.id === product.categoryId);
  const unit = units.find((item) => item.id === product.unitId);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Link
            href="/products"
            className="mt-1 inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            aria-label="بازگشت"
          >
            <ArrowRight className="size-4" />
          </Link>
          <ProductThumb product={product} className="size-12 text-sm" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-slate-900">
                {product.name}
              </h1>
              <Badge variant={product.status === "active" ? "success" : "muted"}>
                {product.status === "active" ? "فعال" : "غیرفعال"}
              </Badge>
              {product.onlineEnabled && <Badge variant="online">در سایت</Badge>}
              {low && <Badge variant="danger">موجودی بحرانی</Badge>}
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1 font-mono">
                <Tag className="size-3.5" />
                {product.sku}
              </span>
              <span className="inline-flex items-center gap-1 font-mono">
                <Barcode className="size-3.5" />
                {product.barcode}
              </span>
              <span>{category?.name}</span>
              <span>{brand?.name}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/stock-transfers/create"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeftRight className="size-4" />
            حواله انتقال
          </Link>
          <Link
            href="/labels"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Barcode className="size-4" />
            چاپ برچسب
          </Link>
          <Link
            href="/products"
            className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"
          >
            ویرایش کالا
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="موجودی کل"
          value={formatNumber(totalStock)}
          hint={`حداقل ${formatNumber(product.minStock)} ${unit?.shortName ?? ""}`}
          icon={Boxes}
          accent={low ? "rose" : "teal"}
        />
        <StatCard
          title="ارزش موجودی"
          value={formatMoney(stockValue)}
          hint="به قیمت خرید"
          icon={Warehouse}
          accent="slate"
        />
        <StatCard
          title="حاشیه سود"
          value={`${formatNumber(Math.round(margin))}٪`}
          hint={`${formatMoney(product.purchasePrice, false)} → ${formatMoney(product.sellPrice, false)}`}
          icon={TrendingUp}
          accent="blue"
        />
        <StatCard
          title="فروش تجمعی"
          value={formatNumber(product.soldUnits ?? 0)}
          hint="از ابتدای ثبت کالا"
          icon={Package}
          accent="amber"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Panel
          title="موجودی به تفکیک محل"
          description="انبار مرکزی، فروشگاه آنلاین و شعب حضوری"
          bodyClassName="p-0"
        >
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">محل</th>
                <th className="px-4 py-2.5 font-medium">موجودی</th>
                <th className="px-4 py-2.5 font-medium">سهم</th>
                <th className="px-4 py-2.5 font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {locations.map((location) => {
                const qty = product.stock[location.id] ?? 0;
                const share = totalStock > 0 ? (qty / totalStock) * 100 : 0;
                const branchLow = qty < product.minStock / 3;
                return (
                  <tr key={location.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 text-slate-700">
                      {location.name}
                    </td>
                    <td className="px-4 py-2.5 font-medium tabular-nums text-slate-900">
                      {formatNumber(qty)}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            branchLow ? "bg-rose-500" : "bg-teal-600",
                          )}
                          style={{ width: `${share}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      {qty === 0 ? (
                        <Badge variant="danger">ناموجود</Badge>
                      ) : branchLow ? (
                        <Badge variant="warning">کم</Badge>
                      ) : (
                        <Badge variant="success">کافی</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="flex flex-wrap items-end gap-2 border-t border-slate-100 p-3">
            <label className="min-w-0 flex-1">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                تعدیل سریع موجودی
              </span>
              <select
                value={adjustLocation}
                onChange={(event) =>
                  setAdjustLocation(event.target.value as LocationId)
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm"
              >
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </label>
            <input
              type="number"
              value={adjustQty}
              onChange={(event) => setAdjustQty(Number(event.target.value) || 0)}
              className="h-9 w-24 rounded-lg border border-slate-200 px-2 text-center text-sm tabular-nums"
            />
            <button
              type="button"
              onClick={() => {
                store.adjustStock(product.id, adjustLocation, adjustQty);
                toast.success(
                  "موجودی به‌روز شد",
                  `${getLocationName(adjustLocation)} · ${adjustQty > 0 ? "+" : ""}${formatNumber(adjustQty)}`,
                );
              }}
              className="h-9 rounded-lg bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"
            >
              اعمال
            </button>
          </div>
        </Panel>

        <Panel title="قیمت‌گذاری و مشخصات" description="قیمت هر کانال فروش">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="قیمت خرید" value={formatMoney(product.purchasePrice)} />
            <Field label="قیمت فروش" value={formatMoney(product.sellPrice)} />
            <Field
              label="قیمت مصرف‌کننده"
              value={formatMoney(product.consumerPrice ?? product.sellPrice)}
            />
            <Field
              label="قیمت عمده"
              value={formatMoney(product.wholesalePrice ?? product.sellPrice)}
            />
            <Field label="مالیات" value={`${formatNumber(product.taxPercent)}٪`} />
            <Field label="واحد" value={unit?.name ?? "—"} />
            <Field label="دسته" value={category?.name ?? "—"} />
            <Field label="برند" value={brand?.name ?? "—"} />
            {product.weight && (
              <Field label="وزن" value={`${formatNumber(product.weight)} گرم`} />
            )}
            <Field
              label="نوع کالا"
              value={product.productType === "variable" ? "متغیر" : "تکی"}
            />
          </div>
          {product.description && (
            <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-600">
              {product.description}
            </p>
          )}
        </Panel>
      </div>

      <Panel
        title="آخرین فروش‌های این کالا"
        description="از کدام کانال و کدام شعبه فروخته شده"
        bodyClassName="p-0"
      >
        {salesOfProduct.length === 0 ? (
          <EmptyState
            title="فروشی ثبت نشده"
            description="در بازهٔ اخیر این کالا در هیچ فاکتوری نبوده است."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-right text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">فاکتور</th>
                  <th className="px-4 py-2.5 font-medium">مشتری</th>
                  <th className="px-4 py-2.5 font-medium">محل</th>
                  <th className="px-4 py-2.5 font-medium">تعداد</th>
                  <th className="px-4 py-2.5 font-medium">مبلغ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salesOfProduct.map(({ sale, line }) => (
                  <tr key={sale.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5">
                      <Link
                        href={`/sells/${sale.id}`}
                        className="font-medium text-teal-700 hover:underline"
                      >
                        {sale.invoiceNo}
                      </Link>
                      <div className="text-xs text-slate-500">
                        {formatJalaliShort(sale.date)}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {sale.customer}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">
                      {getLocationName(sale.locationId)}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-slate-700">
                      {formatNumber(line.quantity)}
                    </td>
                    <td className="px-4 py-2.5 font-medium tabular-nums text-slate-800">
                      {formatMoney(line.lineTotal, false)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 px-3 py-2">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-800">
        {value}
      </p>
    </div>
  );
}
