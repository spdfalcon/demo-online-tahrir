"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Diff,
  PackageMinus,
  PackagePlus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  getCountStats,
  getInventoryCount,
  getLineVariance,
  inventoryCountStatusLabels,
} from "@/lib/data/inventory";
import { getLocationName } from "@/lib/data/locations";
import type { InventoryCountLine, InventoryCountStatus } from "@/lib/types";
import {
  formatJalaliDateTime,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const statusVariant: Record<
  InventoryCountStatus,
  "muted" | "info" | "warning" | "success" | "danger"
> = {
  draft: "muted",
  counting: "info",
  review: "warning",
  approved: "success",
  cancelled: "danger",
};

export function InventoryCountDetailPage({ id }: { id: string }) {
  const base = getInventoryCount(id);
  const [status, setStatus] = useState(base?.status ?? "draft");
  const [lines, setLines] = useState<InventoryCountLine[]>(base?.lines ?? []);
  const [toast, setToast] = useState<string | null>(null);
  const [onlyVariance, setOnlyVariance] = useState(false);

  const count = useMemo(
    () =>
      base
        ? { ...base, status, lines }
        : null,
    [base, status, lines],
  );
  const stats = useMemo(
    () => (count ? getCountStats(count) : null),
    [count],
  );

  const visibleLines = onlyVariance
    ? lines.filter(
        (line) => getLineVariance(line.systemQty, line.countedQty) !== 0,
      )
    : lines;

  const suggestedAdjustments = lines
    .map((line) => {
      const variance = getLineVariance(line.systemQty, line.countedQty);
      if (variance === 0) return null;
      return {
        ...line,
        variance,
        type: variance < 0 ? ("decrease" as const) : ("increase" as const),
        qty: Math.abs(variance),
        value: Math.abs(variance) * line.unitCost,
      };
    })
    .filter(Boolean);

  const canEdit = status === "counting" || status === "draft";
  const canApprove = status === "review" || status === "counting";

  const updateCounted = (productId: string, countedQty: number) => {
    setLines((prev) =>
      prev.map((line) =>
        line.productId === productId
          ? { ...line, countedQty: Math.max(0, countedQty) }
          : line,
      ),
    );
  };

  const sendToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  };

  if (!base || !stats) {
    return (
      <p className="p-6 text-sm text-slate-500">دوره انبارگردانی یافت نشد.</p>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={`انبارگردانی ${base.refNo}`}
        description={`${getLocationName(base.locationId)} · ${base.createdBy}`}
        actions={
          <>
            <HeaderButton href="/inventory" variant="secondary">
              بازگشت به فهرست
            </HeaderButton>
            {canEdit && (
              <HeaderButton
                variant="secondary"
                onClick={() => {
                  setStatus("review");
                  sendToast("دوره برای بازبینی مغایرت ارسال شد (دمو)");
                }}
              >
                ارسال به بازبینی
              </HeaderButton>
            )}
            {canApprove && (
              <HeaderButton
                onClick={() => {
                  setStatus("approved");
                  sendToast(
                    "تأیید نهایی انجام و تعدیل پیشنهادی آماده شد (دمو)",
                  );
                }}
              >
                <CheckCircle2 className="ml-1.5 size-4" />
                تأیید نهایی
              </HeaderButton>
            )}
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge variant={statusVariant[status]}>
          {inventoryCountStatusLabels[status]}
        </Badge>
        <span className="text-slate-500">
          شروع: {formatJalaliDateTime(base.startedAt)}
        </span>
        {base.completedAt && (
          <span className="text-slate-500">
            پایان: {formatJalaliDateTime(base.completedAt)}
          </span>
        )}
        {base.reviewedBy && (
          <span className="text-slate-500">تأیید: {base.reviewedBy}</span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="اقلام شمارش"
          value={formatNumber(lines.length)}
          icon={ClipboardList}
          accent="teal"
        />
        <StatCard
          title="ردیف مغایرت"
          value={formatNumber(stats.varianceLines)}
          icon={Diff}
          accent="amber"
        />
        <StatCard
          title="کسری"
          value={formatMoney(stats.shortageValue)}
          hint={`${formatNumber(stats.shortageQty)} واحد`}
          icon={PackageMinus}
          accent="rose"
        />
        <StatCard
          title="اضافی"
          value={formatMoney(stats.surplusValue)}
          hint={`${formatNumber(stats.surplusQty)} واحد`}
          icon={PackagePlus}
          accent="blue"
        />
      </div>

      <Panel
        title="لیست شمارش"
        description="موجودی سیستم در برابر شمارش فیزیکی"
        action={
          <label className="inline-flex items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={onlyVariance}
              onChange={(e) => setOnlyVariance(e.target.checked)}
              className="rounded border-slate-300"
            />
            فقط مغایرت‌ها
          </label>
        }
        bodyClassName="overflow-x-auto p-0"
      >
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-3 py-2.5 text-right font-medium">کالا</th>
              <th className="px-3 py-2.5 text-right font-medium">سیستمی</th>
              <th className="px-3 py-2.5 text-right font-medium">شمارش</th>
              <th className="px-3 py-2.5 text-right font-medium">مغایرت</th>
              <th className="px-3 py-2.5 text-right font-medium">ارزش مغایرت</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleLines.map((line) => {
              const variance = getLineVariance(
                line.systemQty,
                line.countedQty,
              );
              return (
                <tr
                  key={line.productId}
                  className={cn(variance !== 0 && "bg-amber-50/40")}
                >
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">
                      {line.productName}
                    </div>
                    <div className="text-xs text-slate-400">{line.sku}</div>
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatNumber(line.systemQty)}
                  </td>
                  <td className="px-3 py-2.5">
                    {canEdit ? (
                      <input
                        type="number"
                        min={0}
                        value={line.countedQty}
                        onChange={(e) =>
                          updateCounted(
                            line.productId,
                            Number(e.target.value) || 0,
                          )
                        }
                        className="h-9 w-24 rounded-lg border border-slate-200 bg-white px-2 text-sm tabular-nums outline-none focus:border-teal-600"
                      />
                    ) : (
                      <span className="tabular-nums text-slate-700">
                        {formatNumber(line.countedQty)}
                      </span>
                    )}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-2.5 font-medium tabular-nums",
                      variance < 0
                        ? "text-rose-700"
                        : variance > 0
                          ? "text-emerald-700"
                          : "text-slate-500",
                    )}
                  >
                    {variance > 0 ? "+" : ""}
                    {formatNumber(variance)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-slate-700">
                    {formatMoney(Math.abs(variance) * line.unitCost, false)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>

      <Panel
        title="تعدیل پیشنهادی"
        description="پس از تأیید نهایی می‌توان این اقلام را به تعدیل موجودی تبدیل کرد"
        bodyClassName="p-0"
      >
        {suggestedAdjustments.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-500">
            مغایرتی برای پیشنهاد تعدیل وجود ندارد.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 text-right font-medium">کالا</th>
                  <th className="px-3 py-2.5 text-right font-medium">نوع</th>
                  <th className="px-3 py-2.5 text-right font-medium">تعداد</th>
                  <th className="px-3 py-2.5 text-right font-medium">مبلغ</th>
                  <th className="px-3 py-2.5 text-right font-medium">دلیل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {suggestedAdjustments.map((item) =>
                  item ? (
                    <tr key={item.productId}>
                      <td className="px-3 py-2.5">
                        <div className="font-medium text-slate-800">
                          {item.productName}
                        </div>
                        <div className="text-xs text-slate-400">{item.sku}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge
                          variant={
                            item.type === "decrease" ? "danger" : "success"
                          }
                        >
                          {item.type === "decrease" ? "کاهش" : "افزایش"}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(item.qty)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatMoney(item.value, false)}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {item.type === "decrease"
                          ? "کسری انبارگردانی"
                          : "اضافی انبارگردانی"}
                      </td>
                    </tr>
                  ) : null,
                )}
              </tbody>
            </table>
          </div>
        )}
        {status === "approved" && suggestedAdjustments.length > 0 && (
          <div className="border-t border-slate-100 px-4 py-3">
            <HeaderButton
              href="/stock-adjustments/create"
              variant="secondary"
            >
              ایجاد تعدیل از مغایرت‌ها
            </HeaderButton>
          </div>
        )}
      </Panel>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
