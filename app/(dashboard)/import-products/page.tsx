import { ProductImportWizard } from "@/components/products/import-wizard";
import { productImportRows } from "@/lib/data/product-imports";

export default function ImportProductsRoutePage() {
  return (
    <ProductImportWizard
      title="وارد کردن کالاها"
      description="ورود دسته‌ای کالا از فایل CSV به کاتالوگ"
      sampleFileName="products-online-tahrir.csv"
      mode="products"
      productRows={productImportRows}
    />
  );
}
