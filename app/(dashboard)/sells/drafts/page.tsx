import { SaleDocumentsPage } from "@/components/sales/sale-documents-page";
import { saleDrafts } from "@/lib/data/sale-extras";

export default function SaleDraftsRoutePage() {
  return (
    <SaleDocumentsPage
      kind="draft"
      rows={saleDrafts}
      createHref="/sells/create?status=draft"
    />
  );
}
