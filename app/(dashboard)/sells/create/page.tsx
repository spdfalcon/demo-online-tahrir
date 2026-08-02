import { SaleCreatePage } from "@/components/sales/sale-create-page";

export default async function SaleCreateRoutePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status =
    params.status === "draft"
      ? "draft"
      : params.status === "quotation"
        ? "quotation"
        : "final";

  return <SaleCreatePage defaultStatus={status} />;
}
