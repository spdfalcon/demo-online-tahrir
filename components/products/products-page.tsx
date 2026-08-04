"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Package,
  Pencil,
  Plus,
  Search,
  Tags,
  Trash2,
  Warehouse,
} from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { ProductThumb } from "@/components/products/product-thumb";
import { Badge } from "@/components/ui/badge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  brandMap,
  brands,
  categories,
  categoryMap,
  priceGroupMap,
  sellingPriceGroups,
  unitMap,
  units,
  variationTemplates,
  warrantyMap,
  warranties,
} from "@/lib/data/catalog";
import { getLocationName, locations } from "@/lib/data/locations";
import {
  getProductPotentialProfit,
  getProductsFiltered,
  getProductStockValue,
  getProductTotalStock,
  normalizeProduct,
  products as initialProducts,
} from "@/lib/data/products-stats";
import type { LocationId, Product, ProductType } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import { formatMoney, formatNumber, toPersianDigits } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type FormTab = "basic" | "pricing" | "stock" | "online" | "more";
type ViewTab = "info" | "stock" | "channels";

const formTabs: Array<{ id: FormTab; label: string }> = [
  { id: "basic", label: "اطلاعات پایه" },
  { id: "pricing", label: "قیمت‌گذاری" },
  { id: "stock", label: "موجودی" },
  { id: "online", label: "فروش آنلاین" },
  { id: "more", label: "بیشتر" },
];

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

function emptyStock(): Product["stock"] {
  return {
    "LOC-WH": 0,
    "LOC-ON": 0,
    "LOC-VN": 0,
    "LOC-EK": 0,
    "LOC-SH": 0,
  };
}

function emptyProduct(): Product {
  return normalizeProduct({
    id: `prd-new-${Date.now()}`,
    name: "",
    sku: "",
    barcode: "",
    brandId: brands[0]?.id ?? "br-psk",
    categoryId: categories[0]?.id ?? "cat-writing",
    unitId: "u-pcs",
    purchasePrice: 0,
    sellPrice: 0,
    taxPercent: 9,
    priceGroupId: "pg-retail",
    minStock: 20,
    stock: emptyStock(),
    status: "active",
    imageTone: "teal",
    productType: "single",
    enableStockManagement: true,
    notForSale: false,
    onlineEnabled: true,
  });
}

function productTypeLabel(type?: ProductType) {
  return type === "variable" ? "متغیر" : "تکی";
}

function locationSummary(stock: Product["stock"]) {
  const short: Record<LocationId, string> = {
    "LOC-WH": "انبار",
    "LOC-ON": "آنلاین",
    "LOC-VN": "ونک",
    "LOC-EK": "اکباتان",
    "LOC-SH": "شریعتی",
  };
  const active = locations.filter((loc) => stock[loc.id] > 0);
  if (active.length === 0) return "—";
  if (active.length <= 2) {
    return active.map((loc) => short[loc.id]).join("، ");
  }
  return `${active
    .slice(0, 2)
    .map((loc) => short[loc.id])
    .join("، ")} +${formatNumber(active.length - 2)}`;
}

export function ProductsPage() {
  const { locationId } = useWorkspace();
  const [rows, setRows] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [brandId, setBrandId] = useState("all");
  const [categoryId, setCategoryId] = useState("all");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("active");
  const [productType, setProductType] = useState<ProductType | "all">("all");
  const [lowOnly, setLowOnly] = useState(false);
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [notForSale, setNotForSale] = useState<"all" | "yes" | "no">("all");
  const [toast, setToast] = useState<string | null>(null);

  const [mode, setMode] = useState<"closed" | "create" | "edit" | "view">(
    "closed",
  );
  const [selected, setSelected] = useState<Product | null>(null);
  const [draft, setDraft] = useState<Product>(emptyProduct());
  const [formTab, setFormTab] = useState<FormTab>("basic");
  const [viewTab, setViewTab] = useState<ViewTab>("info");
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  };

  const filtered = useMemo(
    () =>
      getProductsFiltered({
        locationId,
        query,
        brandId,
        categoryId,
        status,
        productType,
        lowOnly,
        onlineOnly,
        notForSale,
      }).filter((product) => rows.some((row) => row.id === product.id)),
    [
      rows,
      locationId,
      query,
      brandId,
      categoryId,
      status,
      productType,
      lowOnly,
      onlineOnly,
      notForSale,
    ],
  );

  const stats = useMemo(() => {
    const active = filtered.filter((p) => p.status === "active").length;
    const low = filtered.filter((p) => {
      const total = getProductTotalStock(p);
      const value = locationId === "all" ? total : p.stock[locationId];
      return value < p.minStock;
    }).length;
    const stockValue = filtered.reduce(
      (sum, p) => sum + getProductStockValue(p, locationId, "purchase"),
      0,
    );
    const online = filtered.filter((p) => p.onlineEnabled).length;
    return { count: filtered.length, active, low, stockValue, online };
  }, [filtered, locationId]);

  const openCreate = () => {
    setDraft(emptyProduct());
    setFormTab("basic");
    setMode("create");
  };

  const openEdit = (product: Product) => {
    setDraft({ ...product, stock: { ...product.stock } });
    setFormTab("basic");
    setMode("edit");
    setSelected(product);
  };

  const openView = (product: Product) => {
    setSelected(product);
    setViewTab("info");
    setMode("view");
  };

  const closeModal = () => {
    setMode("closed");
    setSelected(null);
  };

  const saveProduct = () => {
    const normalized = normalizeProduct(draft);
    if (!normalized.name.trim() || !normalized.sku.trim()) {
      showToast("نام و SKU الزامی است");
      return;
    }
    if (mode === "create") {
      setRows((prev) => [normalized, ...prev]);
      showToast("کالا با موفقیت ثبت شد");
    } else {
      setRows((prev) =>
        prev.map((item) => (item.id === normalized.id ? normalized : item)),
      );
      showToast("تغییرات ذخیره شد");
    }
    closeModal();
  };

  const toggleStatus = (product: Product) => {
    const next = product.status === "active" ? "inactive" : "active";
    setRows((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, status: next } : item,
      ),
    );
    showToast(next === "active" ? "کالا فعال شد" : "کالا غیرفعال شد");
  };

  const deleteProduct = (product: Product) => {
    setRows((prev) => prev.filter((item) => item.id !== product.id));
    setConfirmDelete(null);
    if (selected?.id === product.id) closeModal();
    showToast("کالا حذف شد");
  };

  const updateDraft = <K extends keyof Product>(key: K, value: Product[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updateStock = (locId: LocationId, value: number) => {
    setDraft((prev) => ({
      ...prev,
      stock: { ...prev.stock, [locId]: Math.max(0, value) },
    }));
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="کالاها"
        description="کاتالوگ لوازم تحریر — سازگار با توربین + موجودی چندکاناله (آنلاین، حضوری، عمده)"
        actions={
          <>
            <HeaderButton
              variant="secondary"
              onClick={() => showToast("خروجی CSV آماده شد (دمو)")}
            >
              <FileText className="ml-1.5 size-4" />
              CSV
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() => showToast("خروجی Excel آماده شد (دمو)")}
            >
              <FileSpreadsheet className="ml-1.5 size-4" />
              Excel
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() => showToast("فایل موجودی Excel دانلود شد (دمو)")}
            >
              <Download className="ml-1.5 size-4" />
              دانلود موجودی
            </HeaderButton>
            <HeaderButton href="/update-product-price" variant="secondary">
              بروزرسانی قیمت
            </HeaderButton>
            <HeaderButton href="/labels" variant="secondary">
              <Tags className="ml-1.5 size-4" />
              چاپ برچسب
            </HeaderButton>
            <HeaderButton onClick={openCreate}>
              <Plus className="ml-1.5 size-4" />
              افزودن کالا
            </HeaderButton>
          </>
        }
      />

      <div className="flex flex-wrap gap-2 text-xs">
        <Link
          href="/import-products"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-600 hover:border-teal-300 hover:text-teal-700"
        >
          وارد کردن کالاها
        </Link>
        <Link
          href="/import-opening-stock"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-600 hover:border-teal-300 hover:text-teal-700"
        >
          وارد کردن موجودی اول دوره
        </Link>
        <Link
          href="/brands"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-600 hover:border-teal-300 hover:text-teal-700"
        >
          برندها
        </Link>
        <Link
          href="/categories"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-600 hover:border-teal-300 hover:text-teal-700"
        >
          دسته‌ها
        </Link>
        <Link
          href="/units"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-600 hover:border-teal-300 hover:text-teal-700"
        >
          واحدها
        </Link>
        <Link
          href="/selling-price-group"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-600 hover:border-teal-300 hover:text-teal-700"
        >
          گروه قیمت فروش
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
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
          title="فروش آنلاین"
          value={formatNumber(stats.online)}
          hint="نمایش در سایت"
          icon={Package}
          accent="amber"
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
          accent="slate"
        />
      </div>

      <Panel title="فهرست کالاها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو نام، SKU، بارکد یا کد کالا..."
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
          <select
            value={productType}
            onChange={(e) =>
              setProductType(e.target.value as ProductType | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه انواع</option>
            <option value="single">تکی</option>
            <option value="variable">متغیر</option>
          </select>
          <select
            value={notForSale}
            onChange={(e) =>
              setNotForSale(e.target.value as "all" | "yes" | "no")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">قابل فروش</option>
            <option value="no">فقط قابل فروش</option>
            <option value="yes">غیرقابل فروش</option>
          </select>
          <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={lowOnly}
              onChange={(e) => setLowOnly(e.target.checked)}
              className="rounded border-slate-300 text-teal-700"
            />
            موجودی کم
          </label>
          <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={onlineOnly}
              onChange={(e) => setOnlineOnly(e.target.checked)}
              className="rounded border-slate-300 text-teal-700"
            />
            فقط آنلاین
          </label>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">تصویر</th>
                <th className="px-3 py-2.5 text-right font-medium">کد کالا</th>
                <th className="px-3 py-2.5 text-right font-medium">نام کالا</th>
                <th className="px-3 py-2.5 text-right font-medium">محل کسب‌وکار</th>
                <th className="px-3 py-2.5 text-right font-medium">قیمت خرید</th>
                <th className="px-3 py-2.5 text-right font-medium">قیمت فروش</th>
                <th className="px-3 py-2.5 text-right font-medium">موجودی فعلی</th>
                <th className="px-3 py-2.5 text-right font-medium">نوع کالا</th>
                <th className="px-3 py-2.5 text-right font-medium">دسته</th>
                <th className="px-3 py-2.5 text-right font-medium">برند</th>
                <th className="px-3 py-2.5 text-right font-medium">مالیات</th>
                <th className="px-3 py-2.5 text-right font-medium">SKU</th>
                <th className="px-3 py-2.5 text-right font-medium">قیمت مصرف‌کننده</th>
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
                      <ProductThumb product={product} />
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-600">
                      {toPersianDigits(product.productCode ?? "—")}
                    </td>
                    <td className="px-3 py-2.5">
                      <Link
                        href={`/products/${product.id}`}
                        className="font-medium text-slate-800 hover:text-teal-700 hover:underline"
                      >
                        {product.name}
                      </Link>
                      {product.variationLabel && (
                        <div className="text-xs text-slate-500">
                          {product.variationLabel}
                        </div>
                      )}
                      {product.notForSale && (
                        <Badge variant="muted" className="mt-1">
                          غیرقابل فروش
                        </Badge>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {locationSummary(product.stock)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-700">
                      {formatMoney(product.purchasePrice, false)}
                    </td>
                    <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                      {formatMoney(product.sellPrice, false)}
                    </td>
                    <td className="px-3 py-2.5">
                      <div
                        className={cn(
                          "tabular-nums",
                          isLow
                            ? "font-semibold text-rose-700"
                            : "text-slate-800",
                        )}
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
                    <td className="px-3 py-2.5">
                      <Badge variant="muted">
                        {productTypeLabel(product.productType)}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge variant="muted">
                        {categoryMap[product.categoryId]?.name}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {brandMap[product.brandId]?.name}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-600">
                      ٪{formatNumber(product.taxPercent)}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-700">
                      {product.sku}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-700">
                      {formatMoney(product.consumerPrice ?? product.sellPrice, false)}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleStatus(product)}
                        className="inline-block"
                      >
                        <Badge
                          variant={
                            product.status === "active" ? "success" : "muted"
                          }
                        >
                          {product.status === "active" ? "فعال" : "غیرفعال"}
                        </Badge>
                      </button>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          onClick={() => openView(product)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
                        >
                          <Eye className="size-3.5" />
                          مشاهده
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil className="size-3.5" />
                          ویرایش
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(product)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="size-3.5" />
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={15}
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
          نمایش {formatNumber(filtered.length)} از {formatNumber(rows.length)} کالا
          {locationId !== "all" &&
            ` · موجودی بر اساس ${getLocationName(locationId)}`}
        </p>
      </Panel>

      {/* Create / Edit modal */}
      <Modal
        open={mode === "create" || mode === "edit"}
        onClose={closeModal}
        title={mode === "create" ? "افزودن کالا" : "ویرایش کالا"}
        className="max-h-[90vh] max-w-3xl overflow-hidden"
      >
        <div className="flex max-h-[calc(90vh-4rem)] flex-col gap-4">
          <OpsTabs tabs={formTabs} value={formTab} onChange={setFormTab} />
          <div className="min-h-0 flex-1 overflow-y-auto pe-1">
          {formTab === "basic" && (
            <div className="grid gap-3 md:grid-cols-2">
              <FormField label="نام کالا" required>
                <input
                  className={field}
                  value={draft.name}
                  onChange={(e) => updateDraft("name", e.target.value)}
                />
              </FormField>
              <FormField label="کد کالا">
                <input
                  className={field}
                  value={draft.productCode ?? ""}
                  onChange={(e) => updateDraft("productCode", e.target.value)}
                  placeholder="خالی = تولید خودکار"
                />
              </FormField>
              <FormField label="SKU" required>
                <input
                  className={field}
                  value={draft.sku}
                  onChange={(e) => updateDraft("sku", e.target.value)}
                />
              </FormField>
              <FormField label="بارکد">
                <input
                  className={field}
                  value={draft.barcode}
                  onChange={(e) => updateDraft("barcode", e.target.value)}
                />
              </FormField>
              <FormField label="نوع بارکد">
                <select
                  className={field}
                  value={draft.barcodeType ?? "EAN13"}
                  onChange={(e) =>
                    updateDraft(
                      "barcodeType",
                      e.target.value as Product["barcodeType"],
                    )
                  }
                >
                  <option value="EAN13">EAN13</option>
                  <option value="CODE128">CODE128</option>
                  <option value="QR">QR</option>
                </select>
              </FormField>
              <FormField label="نوع کالا">
                <select
                  className={field}
                  value={draft.productType ?? "single"}
                  onChange={(e) =>
                    updateDraft("productType", e.target.value as ProductType)
                  }
                >
                  <option value="single">تکی</option>
                  <option value="variable">متغیر</option>
                </select>
              </FormField>
              <FormField label="برند" required>
                <select
                  className={field}
                  value={draft.brandId}
                  onChange={(e) => updateDraft("brandId", e.target.value)}
                >
                  {brands.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="دسته" required>
                <select
                  className={field}
                  value={draft.categoryId}
                  onChange={(e) => updateDraft("categoryId", e.target.value)}
                >
                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="زیردسته">
                <input
                  className={field}
                  value={draft.subCategory ?? ""}
                  onChange={(e) => updateDraft("subCategory", e.target.value)}
                />
              </FormField>
              <FormField label="واحد" required>
                <select
                  className={field}
                  value={draft.unitId}
                  onChange={(e) => updateDraft("unitId", e.target.value)}
                >
                  {units.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="وضعیت">
                <select
                  className={field}
                  value={draft.status}
                  onChange={(e) =>
                    updateDraft("status", e.target.value as Product["status"])
                  }
                >
                  <option value="active">فعال</option>
                  <option value="inactive">غیرفعال</option>
                </select>
              </FormField>
              <FormField label="وزن (گرم)">
                <input
                  className={field}
                  type="number"
                  min={0}
                  value={draft.weight ?? 0}
                  onChange={(e) =>
                    updateDraft("weight", Number(e.target.value) || 0)
                  }
                />
              </FormField>
            </div>
          )}

          {formTab === "pricing" && (
            <div className="grid gap-3 md:grid-cols-2">
              <FormField label="قیمت خرید (تومان)" required>
                <input
                  className={field}
                  type="number"
                  min={0}
                  value={draft.purchasePrice}
                  onChange={(e) =>
                    updateDraft("purchasePrice", Number(e.target.value) || 0)
                  }
                />
              </FormField>
              <FormField label="قیمت فروش (تومان)" required>
                <input
                  className={field}
                  type="number"
                  min={0}
                  value={draft.sellPrice}
                  onChange={(e) =>
                    updateDraft("sellPrice", Number(e.target.value) || 0)
                  }
                />
              </FormField>
              <FormField label="قیمت مصرف‌کننده">
                <input
                  className={field}
                  type="number"
                  min={0}
                  value={draft.consumerPrice ?? draft.sellPrice}
                  onChange={(e) =>
                    updateDraft("consumerPrice", Number(e.target.value) || 0)
                  }
                />
              </FormField>
              <FormField label="قیمت عمده">
                <input
                  className={field}
                  type="number"
                  min={0}
                  value={draft.wholesalePrice ?? 0}
                  onChange={(e) =>
                    updateDraft("wholesalePrice", Number(e.target.value) || 0)
                  }
                />
              </FormField>
              <FormField label="گروه قیمت فروش">
                <select
                  className={field}
                  value={draft.priceGroupId}
                  onChange={(e) => updateDraft("priceGroupId", e.target.value)}
                >
                  {sellingPriceGroups.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="مالیات (٪)">
                <input
                  className={field}
                  type="number"
                  min={0}
                  value={draft.taxPercent}
                  onChange={(e) =>
                    updateDraft("taxPercent", Number(e.target.value) || 0)
                  }
                />
              </FormField>
              <label className="flex items-center gap-2 text-sm text-slate-700 md:col-span-2">
                <input
                  type="checkbox"
                  checked={draft.notForSale ?? false}
                  onChange={(e) => updateDraft("notForSale", e.target.checked)}
                  className="rounded border-slate-300 text-teal-700"
                />
                غیرقابل فروش (Not for sale)
              </label>
            </div>
          )}

          {formTab === "stock" && (
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={draft.enableStockManagement ?? true}
                  onChange={(e) =>
                    updateDraft("enableStockManagement", e.target.checked)
                  }
                  className="rounded border-slate-300 text-teal-700"
                />
                مدیریت موجودی فعال
              </label>
              <FormField label="حداقل موجودی / هشدار">
                <input
                  className={field}
                  type="number"
                  min={0}
                  value={draft.minStock}
                  onChange={(e) =>
                    updateDraft("minStock", Number(e.target.value) || 0)
                  }
                />
              </FormField>
              <div className="grid gap-3 md:grid-cols-2">
                {locations.map((location) => (
                  <FormField
                    key={location.id}
                    label={`موجودی · ${location.name}`}
                  >
                    <input
                      className={field}
                      type="number"
                      min={0}
                      value={draft.stock[location.id]}
                      onChange={(e) =>
                        updateStock(
                          location.id,
                          Number(e.target.value) || 0,
                        )
                      }
                    />
                  </FormField>
                ))}
              </div>
              <p className="text-xs text-slate-500">
                مجموع:{" "}
                {formatNumber(getProductTotalStock(draft))}
              </p>
            </div>
          )}

          {formTab === "online" && (
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={draft.onlineEnabled ?? false}
                  onChange={(e) => updateDraft("onlineEnabled", e.target.checked)}
                  className="rounded border-slate-300 text-teal-700"
                />
                نمایش در فروشگاه آنلاین
              </label>
              <FormField label="برچسب تنوع">
                <input
                  className={field}
                  value={draft.variationLabel ?? ""}
                  onChange={(e) => updateDraft("variationLabel", e.target.value)}
                  placeholder="مثلاً آبی / ۰.۷"
                />
              </FormField>
              <FormField label="توضیحات آنلاین">
                <textarea
                  className="min-h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
                  value={draft.onlineDescription ?? ""}
                  onChange={(e) =>
                    updateDraft("onlineDescription", e.target.value)
                  }
                />
              </FormField>
            </div>
          )}

          {formTab === "more" && (
            <div className="grid gap-3 md:grid-cols-2">
              <FormField label="قالب تنوع">
                <select className={field} defaultValue="">
                  <option value="">بدون تنوع</option>
                  {variationTemplates.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="گارانتی">
                <select
                  className={field}
                  value={draft.warrantyId ?? "w-none"}
                  onChange={(e) => updateDraft("warrantyId", e.target.value)}
                >
                  {warranties.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <div className="md:col-span-2">
                <FormField label="توضیحات داخلی">
                  <textarea
                    className="min-h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
                    value={draft.description ?? ""}
                    onChange={(e) => updateDraft("description", e.target.value)}
                  />
                </FormField>
              </div>
            </div>
          )}

          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <HeaderButton variant="secondary" onClick={closeModal}>
              انصراف
            </HeaderButton>
            <HeaderButton onClick={saveProduct}>ذخیره</HeaderButton>
          </div>
        </div>
      </Modal>

      {/* View modal */}
      <Modal
        open={mode === "view" && !!selected}
        onClose={closeModal}
        title="جزئیات کالا"
        className="max-h-[90vh] max-w-2xl overflow-hidden"
      >
        {selected && (
          <div className="flex max-h-[calc(90vh-4rem)] flex-col gap-4 overflow-y-auto pe-1">
            <div className="flex items-start gap-3">
              <ProductThumb product={selected} className="size-14 text-base" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">{selected.name}</p>
                <p className="text-xs text-slate-500">
                  {selected.sku} · کد {toPersianDigits(selected.productCode ?? "—")}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  <Badge
                    variant={selected.status === "active" ? "success" : "muted"}
                  >
                    {selected.status === "active" ? "فعال" : "غیرفعال"}
                  </Badge>
                  <Badge variant="muted">
                    {productTypeLabel(selected.productType)}
                  </Badge>
                  {selected.onlineEnabled && (
                    <ChannelBadge channel="online" />
                  )}
                </div>
              </div>
            </div>

            <OpsTabs
              tabs={[
                { id: "info", label: "اطلاعات" },
                { id: "stock", label: "موجودی" },
                { id: "channels", label: "کانال‌ها" },
              ]}
              value={viewTab}
              onChange={setViewTab}
            />

            {viewTab === "info" && (
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Info label="برند" value={brandMap[selected.brandId]?.name} />
                <Info
                  label="دسته"
                  value={categoryMap[selected.categoryId]?.name}
                />
                <Info label="زیردسته" value={selected.subCategory} />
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
                  label="قیمت مصرف‌کننده"
                  value={formatMoney(
                    selected.consumerPrice ?? selected.sellPrice,
                  )}
                />
                <Info
                  label="قیمت عمده"
                  value={formatMoney(selected.wholesalePrice ?? 0)}
                />
                <Info
                  label="مالیات"
                  value={`٪${formatNumber(selected.taxPercent)}`}
                />
                <Info
                  label="بارکد"
                  value={toPersianDigits(selected.barcode)}
                />
                <Info
                  label="گارانتی"
                  value={
                    selected.warrantyId
                      ? warrantyMap[selected.warrantyId]?.name
                      : "—"
                  }
                />
                {selected.description && (
                  <div className="col-span-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-slate-600">
                    {selected.description}
                  </div>
                )}
              </div>
            )}

            {viewTab === "stock" && (
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <MiniStat
                    label="موجودی کل"
                    value={formatNumber(getProductTotalStock(selected))}
                  />
                  <MiniStat
                    label="فروخته‌شده"
                    value={formatNumber(selected.soldUnits ?? 0)}
                  />
                  <MiniStat
                    label="انتقال"
                    value={formatNumber(selected.transferredUnits ?? 0)}
                  />
                  <MiniStat
                    label="تعدیل"
                    value={formatNumber(selected.adjustedUnits ?? 0)}
                  />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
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
                <p className="text-xs text-slate-500">
                  ارزش موجودی (خرید):{" "}
                  {formatMoney(
                    getProductStockValue(selected, locationId, "purchase"),
                  )}{" "}
                  · سود بالقوه:{" "}
                  {formatMoney(getProductPotentialProfit(selected, locationId))}
                </p>
              </div>
            )}

            {viewTab === "channels" && (
              <div className="space-y-3 text-sm">
                <div className="grid gap-2 sm:grid-cols-3">
                  <ChannelCard
                    channel="online"
                    stock={selected.stock["LOC-ON"]}
                    price={selected.sellPrice}
                    enabled={selected.onlineEnabled}
                  />
                  <ChannelCard
                    channel="instore"
                    stock={
                      selected.stock["LOC-VN"] +
                      selected.stock["LOC-EK"] +
                      selected.stock["LOC-SH"]
                    }
                    price={selected.sellPrice}
                    enabled={!selected.notForSale}
                  />
                  <ChannelCard
                    channel="wholesale"
                    stock={selected.stock["LOC-WH"]}
                    price={selected.wholesalePrice ?? selected.sellPrice * 0.88}
                    enabled={!selected.notForSale}
                  />
                </div>
                {selected.onlineDescription && (
                  <p className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-slate-600">
                    {selected.onlineDescription}
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <HeaderButton
                variant="secondary"
                onClick={() => openEdit(selected)}
              >
                <Pencil className="ml-1.5 size-4" />
                ویرایش
              </HeaderButton>
              <HeaderButton variant="secondary" onClick={closeModal}>
                بستن
              </HeaderButton>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="حذف کالا"
      >
        {confirmDelete && (
          <div className="space-y-4 text-sm">
            <p className="text-slate-700">
              آیا از حذف «{confirmDelete.name}» مطمئن هستید؟
            </p>
            <div className="flex justify-end gap-2">
              <HeaderButton
                variant="secondary"
                onClick={() => setConfirmDelete(null)}
              >
                انصراف
              </HeaderButton>
              <HeaderButton onClick={() => deleteProduct(confirmDelete)}>
                حذف
              </HeaderButton>
            </div>
          </div>
        )}
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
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

function FormField({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="text-slate-600">
        {label}
        {required && <span className="mr-1 text-rose-500">*</span>}
      </span>
      {children}
    </label>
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

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-100 px-3 py-2 text-center">
      <p className="text-[11px] text-slate-500">{label}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-800">
        {value}
      </p>
    </div>
  );
}

function ChannelCard({
  channel,
  stock,
  price,
  enabled,
}: {
  channel: "online" | "instore" | "wholesale";
  stock: number;
  price: number;
  enabled?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-3">
      <div className="mb-2 flex items-center justify-between">
        <ChannelBadge channel={channel} />
        <Badge variant={enabled ? "success" : "muted"}>
          {enabled ? "فعال" : "غیرفعال"}
        </Badge>
      </div>
      <p className="text-xs text-slate-500">موجودی</p>
      <p className="font-semibold tabular-nums text-slate-800">
        {formatNumber(stock)}
      </p>
      <p className="mt-2 text-xs text-slate-500">قیمت</p>
      <p className="font-medium tabular-nums text-slate-800">
        {formatMoney(price, false)}
      </p>
    </div>
  );
}
