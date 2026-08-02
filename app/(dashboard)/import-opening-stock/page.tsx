import { ProductImportWizard } from "@/components/products/import-wizard";
import { openingStockImportRows } from "@/lib/data/product-imports";

export default function ImportOpeningStockRoutePage() {
  return (
    <ProductImportWizard
      title="وارد کردن موجودی اول دوره"
      description="ثبت موجودی اولیه کالاها به‌تفکیک محل کسب‌وکار"
      sampleFileName="opening-stock-online-tahrir.csv"
      mode="stock"
      stockRows={openingStockImportRows}
    />
  );
}
