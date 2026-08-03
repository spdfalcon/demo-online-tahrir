import { Suspense } from "react";
import { WarehouseOpsPage } from "@/components/analytics/warehouse-ops-page";

export default function AnalyticsWarehouseOpsRoute() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">در حال بارگذاری…</div>}>
      <WarehouseOpsPage />
    </Suspense>
  );
}
