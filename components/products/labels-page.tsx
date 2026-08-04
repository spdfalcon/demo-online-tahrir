"use client";

import { useMemo, useState } from "react";
import { Info, Printer, Search, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { priceGroupMap, sellingPriceGroups } from "@/lib/data/catalog";
import { products } from "@/lib/data/products-stats";
import { barcodeSettings, businessSettings } from "@/lib/data/settings";
import type { Product } from "@/lib/types";
import { formatMoney, formatNumber, toPersianDigits } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type LabelProductRow = {
  productId: string;
  quantity: number;
  packingDate: string;
  priceGroupId: string;
};

type PrintFieldKey =
  | "name"
  | "variations"
  | "price"
  | "businessName"
  | "packingDate"
  | "consumerPrice"
  | "productCode";

type PrintFieldConfig = {
  enabled: boolean;
  size: number;
};

const defaultPrintFields: Record<PrintFieldKey, PrintFieldConfig> = {
  name: { enabled: true, size: 15 },
  variations: { enabled: true, size: 17 },
  price: { enabled: true, size: 17 },
  businessName: { enabled: true, size: 20 },
  packingDate: { enabled: true, size: 12 },
  consumerPrice: { enabled: false, size: 12 },
  productCode: { enabled: false, size: 12 },
};

const fieldLabels: Record<PrintFieldKey, string> = {
  name: "نام کالا",
  variations: "تنوع کالا",
  price: "قیمت کالا",
  businessName: "نام کسب و کار",
  packingDate: "چاپ تاریخ بسته بندی",
  consumerPrice: "قیمت مصرف کننده",
  productCode: "کد کالا",
};

const inputCls =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";
const sizeInputCls =
  "h-8 w-16 rounded-lg border border-slate-200 bg-white px-2 text-center text-sm outline-none focus:border-teal-600";

function productSearchLabel(product: Product) {
  const code = product.productCode ?? product.sku;
  const variation = product.variationLabel ? ` ${product.variationLabel}` : "";
  return `${product.name}${variation} کد ${product.sku} - ${code}`;
}

function getProductPrice(
  product: Product,
  priceGroupId: string,
  priceType: "inclusive" | "exclusive",
) {
  let base = product.sellPrice;
  if (priceGroupId === "pg-wholesale") {
    base = product.wholesalePrice ?? Math.round(product.sellPrice * 0.88);
  } else if (priceGroupId === "pg-org") {
    base = Math.round(product.sellPrice * 0.95);
  } else if (priceGroupId === "pg-retail" && product.consumerPrice) {
    base = product.consumerPrice;
  }

  if (priceType === "inclusive") {
    return Math.round(base * (1 + product.taxPercent / 100));
  }
  return base;
}

function BarcodeStrip({ value }: { value: string }) {
  const bars = value
    .slice(-12)
    .split("")
    .map((char, index) => {
      const code = char.charCodeAt(0);
      return 2 + (code % 3) + (index % 2);
    });

  return (
    <div className="flex items-end justify-center gap-px" aria-hidden>
      {bars.map((width, index) => (
        <span
          key={`${value}-${index}`}
          className="bg-slate-900"
          style={{ width, height: 28 }}
        />
      ))}
    </div>
  );
}

export function LabelsPage() {
  const [search, setSearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [rows, setRows] = useState<LabelProductRow[]>([]);
  const [printFields, setPrintFields] =
    useState<Record<PrintFieldKey, PrintFieldConfig>>(defaultPrintFields);
  const [priceType, setPriceType] = useState<"inclusive" | "exclusive">(
    "inclusive",
  );
  const [barcodeSettingId, setBarcodeSettingId] = useState(
    barcodeSettings.find((item) => item.status === "active")?.id ?? "bc1",
  );
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const productMap = useMemo(
    () => Object.fromEntries(products.map((item) => [item.id, item])),
    [],
  );

  const suggestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (product) =>
          !rows.some((row) => row.productId === product.id) &&
          (product.name.toLowerCase().includes(q) ||
            product.sku.toLowerCase().includes(q) ||
            product.barcode.includes(q) ||
            (product.productCode?.includes(q) ?? false) ||
            (product.variationLabel?.toLowerCase().includes(q) ?? false)),
      )
      .slice(0, 12);
  }, [search, rows]);

  const selectedProducts = useMemo(
    () =>
      rows
        .map((row) => ({
          row,
          product: productMap[row.productId],
        }))
        .filter((item): item is { row: LabelProductRow; product: Product } =>
          Boolean(item.product),
        ),
    [rows, productMap],
  );

  const barcodeSetting =
    barcodeSettings.find((item) => item.id === barcodeSettingId) ??
    barcodeSettings[0];

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  };

  const addProduct = (product: Product) => {
    setRows((prev) => [
      ...prev,
      {
        productId: product.id,
        quantity: 1,
        packingDate: "",
        priceGroupId: "",
      },
    ]);
    setSearch("");
    setShowSuggestions(false);
  };

  const updateRow = (
    productId: string,
    patch: Partial<Omit<LabelProductRow, "productId">>,
  ) => {
    setRows((prev) =>
      prev.map((row) =>
        row.productId === productId ? { ...row, ...patch } : row,
      ),
    );
  };

  const removeRow = (productId: string) => {
    setRows((prev) => prev.filter((row) => row.productId !== productId));
  };

  const toggleField = (key: PrintFieldKey, enabled: boolean) => {
    setPrintFields((prev) => ({
      ...prev,
      [key]: { ...prev[key], enabled },
    }));
  };

  const setFieldSize = (key: PrintFieldKey, size: number) => {
    setPrintFields((prev) => ({
      ...prev,
      [key]: { ...prev[key], size: Math.max(8, Math.min(32, size)) },
    }));
  };

  const openPreview = () => {
    if (selectedProducts.length === 0) {
      showToast("حداقل یک کالا برای پیش‌نمایش انتخاب کنید");
      return;
    }
    setPreviewOpen(true);
  };

  const printLabels = () => {
    showToast("ارسال به چاپگر برچسب (دمو)");
    window.print();
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="چاپ برچسب‌ها"
        description="افزودن کالاها، تنظیم اطلاعات نمایشی و پیش‌نمایش برچسب — مطابق توربین"
        actions={
          <HeaderButton href="/products" variant="secondary">
            بازگشت به کالاها
          </HeaderButton>
        }
      />

      <Panel
        title="افزودن کالاها برای تولید برچسب"
        bodyClassName="space-y-4"
      >
        <div className="relative max-w-3xl">
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="نام کالاها را برای چاپ برچسب وارد کنید"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
          />
          {showSuggestions && search.trim() && (
            <div className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
              {suggestions.length > 0 ? (
                suggestions.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => addProduct(product)}
                    className="block w-full border-b border-slate-50 px-3 py-2.5 text-right text-sm text-slate-700 last:border-0 hover:bg-teal-50"
                  >
                    {productSearchLabel(product)}
                  </button>
                ))
              ) : (
                <p className="px-3 py-4 text-center text-sm text-slate-500">
                  کالایی یافت نشد
                </p>
              )}
            </div>
          )}
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">کالاها</th>
                <th className="px-3 py-2.5 text-right font-medium">
                  تعداد برچسب‌ها
                </th>
                <th className="px-3 py-2.5 text-right font-medium">
                  تاریخ بسته‌بندی
                </th>
                <th className="px-3 py-2.5 text-right font-medium">
                  گروه قیمت فروش
                </th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {selectedProducts.map(({ row, product }) => (
                <tr key={product.id} className="hover:bg-slate-50/60">
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">
                      {product.name}
                      {product.variationLabel && (
                        <span className="mr-1 text-slate-500">
                          {product.variationLabel}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-slate-400">
                      {product.sku}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="number"
                      min={1}
                      value={row.quantity}
                      onChange={(e) =>
                        updateRow(product.id, {
                          quantity: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="h-9 w-24 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-600"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      value={row.packingDate}
                      onChange={(e) =>
                        updateRow(product.id, { packingDate: e.target.value })
                      }
                      placeholder="۱۴۰۵/۰۵/۱۳"
                      className="h-9 w-36 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-600"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <select
                      value={row.priceGroupId}
                      onChange={(e) =>
                        updateRow(product.id, {
                          priceGroupId: e.target.value,
                        })
                      }
                      className="h-9 min-w-40 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600"
                    >
                      <option value="">هیچکدام</option>
                      {sellingPriceGroups.map((group) => (
                        <option key={group.id} value={group.id}>
                          {group.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => removeRow(product.id)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="size-3.5" />
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
              {selectedProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-3 py-10 text-center text-slate-500"
                  >
                    با جستجو، کالا را به فهرست اضافه کنید.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel
        title="اطلاعات برای نمایش در برچسب‌ها"
        bodyClassName="space-y-4"
      >
        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <tbody>
              <tr className="border-b border-slate-100">
                <FieldCell
                  fieldKey="name"
                  config={printFields.name}
                  onToggle={toggleField}
                  onSizeChange={setFieldSize}
                />
                <FieldCell
                  fieldKey="variations"
                  config={printFields.variations}
                  onToggle={toggleField}
                  onSizeChange={setFieldSize}
                />
                <FieldCell
                  fieldKey="price"
                  config={printFields.price}
                  onToggle={toggleField}
                  onSizeChange={setFieldSize}
                />
                <td className="px-3 py-3 align-top">
                  <div className="space-y-1">
                    <label className="flex items-center gap-1 text-sm font-medium text-slate-700">
                      نمایش قیمت:
                      <Info className="size-3.5 text-slate-400" />
                    </label>
                    <select
                      value={priceType}
                      onChange={(e) =>
                        setPriceType(
                          e.target.value as "inclusive" | "exclusive",
                        )
                      }
                      className={inputCls}
                    >
                      <option value="inclusive">با مالیات</option>
                      <option value="exclusive">بدون مالیات</option>
                    </select>
                  </div>
                </td>
              </tr>
              <tr className="border-b border-slate-100">
                <FieldCell
                  fieldKey="businessName"
                  config={printFields.businessName}
                  onToggle={toggleField}
                  onSizeChange={setFieldSize}
                />
                <FieldCell
                  fieldKey="packingDate"
                  config={printFields.packingDate}
                  onToggle={toggleField}
                  onSizeChange={setFieldSize}
                />
                <td className="px-3 py-3" />
                <td className="px-3 py-3" />
              </tr>
              <tr>
                <FieldCell
                  fieldKey="consumerPrice"
                  config={printFields.consumerPrice}
                  onToggle={toggleField}
                  onSizeChange={setFieldSize}
                />
                <FieldCell
                  fieldKey="productCode"
                  config={printFields.productCode}
                  onToggle={toggleField}
                  onSizeChange={setFieldSize}
                />
                <td className="px-3 py-3" />
                <td className="px-3 py-3" />
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-4">
          <label className="min-w-56 space-y-1 text-sm">
            <span className="font-medium text-slate-700">تنظیم بارکد:</span>
            <select
              value={barcodeSettingId}
              onChange={(e) => setBarcodeSettingId(e.target.value)}
              className={inputCls}
            >
              {barcodeSettings.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.format})
                </option>
              ))}
            </select>
          </label>

          <HeaderButton onClick={openPreview}>پیش‌نمایش</HeaderButton>
        </div>
      </Panel>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="پیش‌نمایش برچسب‌ها"
        className="max-h-[90vh] max-w-4xl overflow-hidden"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant="muted">{barcodeSetting.name}</Badge>
            <Badge variant="muted">
              {priceType === "inclusive" ? "با مالیات" : "بدون مالیات"}
            </Badge>
            <Badge variant="muted">
              {formatNumber(
                selectedProducts.reduce((sum, item) => sum + item.row.quantity, 0),
              )}{" "}
              برچسب
            </Badge>
          </div>
          <div className="flex gap-2">
            <HeaderButton variant="secondary" onClick={() => setPreviewOpen(false)}>
              <X className="ml-1.5 size-4" />
              بستن
            </HeaderButton>
            <HeaderButton onClick={printLabels}>
              <Printer className="ml-1.5 size-4" />
              چاپ
            </HeaderButton>
          </div>
        </div>

        <div className="grid max-h-[calc(90vh-8rem)] gap-4 overflow-y-auto sm:grid-cols-2 print:grid-cols-3">
          {selectedProducts.flatMap(({ row, product }) =>
            Array.from({ length: row.quantity }, (_, copyIndex) => (
              <LabelPreviewCard
                key={`${product.id}-${copyIndex}`}
                product={product}
                row={row}
                printFields={printFields}
                priceType={priceType}
                barcodeSetting={barcodeSetting}
              />
            )),
          )}
        </div>
      </Modal>

      {showSuggestions && search.trim() && (
        <button
          type="button"
          aria-label="بستن پیشنهادها"
          className="fixed inset-0 z-10"
          onClick={() => setShowSuggestions(false)}
        />
      )}

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function FieldCell({
  fieldKey,
  config,
  onToggle,
  onSizeChange,
}: {
  fieldKey: PrintFieldKey;
  config: PrintFieldConfig;
  onToggle: (key: PrintFieldKey, enabled: boolean) => void;
  onSizeChange: (key: PrintFieldKey, size: number) => void;
}) {
  return (
    <td className="px-3 py-3 align-top">
      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
        <input
          type="checkbox"
          checked={config.enabled}
          onChange={(e) => onToggle(fieldKey, e.target.checked)}
          className="rounded border-slate-300 text-teal-700"
        />
        {fieldLabels[fieldKey]}
      </label>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-xs text-slate-500">اندازه</span>
        <input
          type="number"
          min={8}
          max={32}
          value={config.size}
          onChange={(e) => onSizeChange(fieldKey, Number(e.target.value) || 12)}
          className={sizeInputCls}
        />
      </div>
    </td>
  );
}

function LabelPreviewCard({
  product,
  row,
  printFields,
  priceType,
  barcodeSetting,
}: {
  product: Product;
  row: LabelProductRow;
  printFields: Record<PrintFieldKey, PrintFieldConfig>;
  priceType: "inclusive" | "exclusive";
  barcodeSetting: (typeof barcodeSettings)[number];
}) {
  const price = getProductPrice(product, row.priceGroupId, priceType);
  const consumerPrice = product.consumerPrice ?? product.sellPrice;
  const groupName = row.priceGroupId
    ? priceGroupMap[row.priceGroupId]?.name
    : null;

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-300 bg-white p-3 shadow-sm print:break-inside-avoid",
        barcodeSetting.format === "QR" ? "text-center" : "",
      )}
      style={{
        minHeight: `${barcodeSetting.heightMm * 2}px`,
        maxWidth: `${barcodeSetting.widthMm * 3}px`,
      }}
    >
      {printFields.businessName.enabled && (
        <p
          className="font-bold text-slate-900"
          style={{ fontSize: printFields.businessName.size }}
        >
          {businessSettings.tradeName}
        </p>
      )}

      {printFields.name.enabled && (
        <p
          className="mt-1 font-semibold leading-snug text-slate-800"
          style={{ fontSize: printFields.name.size }}
        >
          {product.name}
        </p>
      )}

      {printFields.variations.enabled && product.variationLabel && (
        <p
          className="text-slate-600"
          style={{ fontSize: printFields.variations.size }}
        >
          {product.variationLabel}
        </p>
      )}

      {printFields.price.enabled && (
        <p
          className="mt-1 font-bold tabular-nums text-teal-800"
          style={{ fontSize: printFields.price.size }}
        >
          {formatMoney(price)}
          {groupName && (
            <span className="mr-1 text-[10px] font-normal text-slate-500">
              ({groupName})
            </span>
          )}
        </p>
      )}

      {printFields.consumerPrice.enabled && (
        <p
          className="text-slate-600"
          style={{ fontSize: printFields.consumerPrice.size }}
        >
          مصرف‌کننده: {formatMoney(consumerPrice)}
        </p>
      )}

      {printFields.productCode.enabled && product.productCode && (
        <p
          className="font-mono text-slate-500"
          style={{ fontSize: printFields.productCode.size }}
        >
          {toPersianDigits(product.productCode)}
        </p>
      )}

      <div className="my-2">
        {barcodeSetting.format === "QR" ? (
          <div className="mx-auto flex size-16 items-center justify-center rounded border border-slate-200 bg-slate-50 text-[10px] text-slate-500">
            QR
          </div>
        ) : (
          <BarcodeStrip value={product.barcode} />
        )}
        <p className="mt-1 text-center font-mono text-[10px] tracking-widest text-slate-600">
          {toPersianDigits(product.barcode)}
        </p>
      </div>

      {printFields.packingDate.enabled && row.packingDate && (
        <p
          className="text-slate-500"
          style={{ fontSize: printFields.packingDate.size }}
        >
          بسته‌بندی: {toPersianDigits(row.packingDate)}
        </p>
      )}

      <p className="mt-1 text-[9px] text-slate-400">{product.sku}</p>
    </div>
  );
}
