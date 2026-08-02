import { notFound } from "next/navigation";
import { InventoryCountDetailPage } from "@/components/inventory/inventory-count-detail-page";
import { getInventoryCount, inventoryCounts } from "@/lib/data/inventory";

export function generateStaticParams() {
  return inventoryCounts.map((count) => ({ id: count.id }));
}

export default async function InventoryCountDetailRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!getInventoryCount(id)) notFound();
  return <InventoryCountDetailPage id={id} />;
}
