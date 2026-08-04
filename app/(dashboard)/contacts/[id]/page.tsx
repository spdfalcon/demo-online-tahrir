import { CustomerDetailPage } from "@/components/contacts/customer-detail-page";

export default async function CustomerDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CustomerDetailPage customerId={id} />;
}
