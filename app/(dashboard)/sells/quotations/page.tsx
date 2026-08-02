import { SaleDocumentsPage } from "@/components/sales/sale-documents-page";
import { saleQuotations } from "@/lib/data/sale-extras";

export default function SaleQuotationsRoutePage() {
  return (
    <SaleDocumentsPage
      kind="quotation"
      rows={saleQuotations}
      createHref="/sells/create?status=quotation"
    />
  );
}
