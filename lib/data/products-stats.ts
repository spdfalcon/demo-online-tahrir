import { products as rawProducts, getProductTotalStock } from "@/lib/data/products";
import type { LocationId, Product, ProductType } from "@/lib/types";

export { getProductTotalStock };

function productCode(id: string) {
  const num = id.replace(/\D/g, "") || "0";
  return num.padStart(7, "0");
}

export function normalizeProduct(product: Product): Product {
  const totalStock = getProductTotalStock(product);
  return {
    ...product,
    productCode: product.productCode ?? productCode(product.id),
    productType: product.productType ?? (product.variationLabel ? "variable" : "single"),
    barcodeType: product.barcodeType ?? "EAN13",
    consumerPrice: product.consumerPrice ?? product.sellPrice,
    wholesalePrice:
      product.wholesalePrice ??
      Math.round(product.sellPrice * (product.priceGroupId.includes("wholesale") ? 1 : 0.88)),
    enableStockManagement: product.enableStockManagement ?? true,
    notForSale: product.notForSale ?? false,
    onlineEnabled: product.onlineEnabled ?? Boolean(product.onlineDescription || product.stock["LOC-ON"] > 0),
    soldUnits: product.soldUnits ?? Math.round(totalStock * 0.4 + 10),
    transferredUnits: product.transferredUnits ?? Math.round(totalStock * 0.05),
    adjustedUnits: product.adjustedUnits ?? Math.round(totalStock * 0.02),
    description: product.description ?? product.onlineDescription,
  };
}

export const products = rawProducts.map(normalizeProduct);

export function getProductsFiltered(options: {
  locationId: LocationId | "all";
  query?: string;
  brandId?: string | "all";
  categoryId?: string | "all";
  status?: "all" | "active" | "inactive";
  productType?: ProductType | "all";
  lowOnly?: boolean;
  onlineOnly?: boolean;
  notForSale?: "all" | "yes" | "no";
}) {
  const q = options.query?.trim().toLowerCase() ?? "";
  return products.filter((product) => {
    if (options.brandId && options.brandId !== "all" && product.brandId !== options.brandId) {
      return false;
    }
    if (
      options.categoryId &&
      options.categoryId !== "all" &&
      product.categoryId !== options.categoryId
    ) {
      return false;
    }
    if (options.status && options.status !== "all" && product.status !== options.status) {
      return false;
    }
    if (
      options.productType &&
      options.productType !== "all" &&
      product.productType !== options.productType
    ) {
      return false;
    }
    if (options.notForSale === "yes" && !product.notForSale) return false;
    if (options.notForSale === "no" && product.notForSale) return false;
    if (options.onlineOnly && !product.onlineEnabled) return false;

    const total = getProductTotalStock(product);
    const locationStock =
      options.locationId === "all" ? total : product.stock[options.locationId];
    const isLow =
      options.locationId === "all"
        ? total < product.minStock
        : locationStock < product.minStock;
    if (options.lowOnly && !isLow) return false;

    if (!q) return true;
    return (
      product.name.toLowerCase().includes(q) ||
      product.sku.toLowerCase().includes(q) ||
      product.barcode.includes(q) ||
      (product.productCode?.includes(q) ?? false) ||
      (product.subCategory?.toLowerCase().includes(q) ?? false)
    );
  });
}

export function getProductStockValue(
  product: Product,
  locationId: LocationId | "all",
  basis: "purchase" | "sell" = "purchase",
) {
  const qty =
    locationId === "all"
      ? getProductTotalStock(product)
      : product.stock[locationId];
  const price = basis === "purchase" ? product.purchasePrice : product.sellPrice;
  return qty * price;
}

export function getProductPotentialProfit(
  product: Product,
  locationId: LocationId | "all",
) {
  const qty =
    locationId === "all"
      ? getProductTotalStock(product)
      : product.stock[locationId];
  return qty * (product.sellPrice - product.purchasePrice);
}
