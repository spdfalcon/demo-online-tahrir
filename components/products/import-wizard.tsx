"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { formatMoney, formatNumber, toPersianDigits } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { OpeningStockImportRow, ProductImportRow } from "@/lib/types";

type Step = 1 | 2 | 3;

const productImportColumns = [
  { no: 1, name: "نام کالا", required: true, hint: "" },
  { no: 2, name: "SKU", required: true, hint: "یکتا" },
  { no: 3, name: "بارکد", required: false, hint: "" },
  { no: 4, name: "نوع بارکد", required: false, hint: "EAN13 / CODE128" },
  { no: 5, name: "برند", required: false, hint: "نام برند" },
  { no: 6, name: "دسته", required: false, hint: "" },
  { no: 7, name: "زیردسته", required: false, hint: "" },
  { no: 8, name: "واحد", required: true, hint: "عدد / بسته / ..." },
  { no: 9, name: "نوع کالا", required: false, hint: "single / variable" },
  { no: 10, name: "قیمت خرید", required: true, hint: "تومان" },
  { no: 11, name: "قیمت فروش", required: true, hint: "تومان" },
  { no: 12, name: "قیمت مصرف‌کننده", required: false, hint: "" },
  { no: 13, name: "مالیات (٪)", required: false, hint: "پیش‌فرض ۹" },
  { no: 14, name: "گروه قیمت", required: false, hint: "" },
  { no: 15, name: "کد کالا", required: false, hint: "خالی = خودکار" },
  { no: 16, name: "حداقل موجودی", required: false, hint: "" },
  { no: 17, name: "مدیریت موجودی", required: false, hint: "1=بله · 0=خیر" },
  { no: 18, name: "غیرقابل فروش", required: false, hint: "1=بله" },
  { no: 19, name: "فروش آنلاین", required: false, hint: "1=بله" },
  { no: 20, name: "توضیحات", required: false, hint: "" },
  { no: 21, name: "محل LOC-WH", required: false, hint: "موجودی انبار" },
  { no: 22, name: "محل LOC-ON", required: false, hint: "فروشگاه آنلاین" },
  { no: 23, name: "محل LOC-VN", required: false, hint: "شعبه ونک" },
  { no: 24, name: "محل LOC-EK", required: false, hint: "شعبه اکباتان" },
  { no: 25, name: "محل LOC-SH", required: false, hint: "شعبه شریعتی" },
] as const;

const stockImportColumns = [
  { no: 1, name: "SKU", required: true, hint: "کد کالا موجود" },
  { no: 2, name: "نام کالا", required: false, hint: "برای بررسی" },
  { no: 3, name: "محل", required: true, hint: "LOC-WH · LOC-ON · ..." },
  { no: 4, name: "تعداد", required: true, hint: "موجودی اول دوره" },
  { no: 5, name: "قیمت واحد", required: false, hint: "اختیاری" },
] as const;

export function ProductImportWizard({
  title,
  description,
  sampleFileName,
  mode,
  productRows,
  stockRows,
}: {
  title: string;
  description: string;
  sampleFileName: string;
  mode: "products" | "stock";
  productRows?: ProductImportRow[];
  stockRows?: OpeningStockImportRow[];
}) {
  const [step, setStep] = useState<Step>(1);
  const [fileName, setFileName] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showInstructions, setShowInstructions] = useState(true);

  const importColumns =
    mode === "products" ? productImportColumns : stockImportColumns;

  const rows = mode === "products" ? productRows ?? [] : stockRows ?? [];
  const validCount = rows.filter((row) => row.valid).length;
  const invalidCount = rows.length - validCount;

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        description={description}
        actions={
          <HeaderButton href="/products" variant="secondary">
            بازگشت به کالاها
          </HeaderButton>
        }
      />

      <ol className="grid gap-2 sm:grid-cols-3">
        {["انتخاب فایل", "پیش‌نمایش", "نتیجه"].map((label, index) => {
          const current = (index + 1) as Step;
          return (
            <li
              key={label}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-3 py-3 text-sm",
                step === current
                  ? "border-teal-600 bg-teal-50 text-teal-900"
                  : step > current
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-white text-slate-500",
              )}
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-white/80 text-xs font-semibold">
                {toPersianDigits(index + 1)}
              </span>
              {label}
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <Panel title="مرحله ۱ · فایل ورودی" bodyClassName="space-y-4">
          <button
            type="button"
            onClick={() => {
              setShowInstructions(false);
              setFileName(sampleFileName);
              setStep(2);
              setConfirmed(false);
            }}
            className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center hover:border-teal-500 hover:bg-teal-50/40"
          >
            <div className="flex size-12 items-center justify-center rounded-full bg-white shadow-sm">
              <Upload className="size-5 text-teal-700" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-800">
                فایل CSV را انتخاب کنید
              </p>
              <p className="mt-1 text-xs text-slate-500">
                یا از فایل نمونه دمو استفاده کنید
              </p>
            </div>
          </button>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setToast(`دانلود ${sampleFileName}`)}
              className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700"
            >
              <Download className="ml-1.5 size-4" />
              دانلود نمونه
            </button>
            <button
              type="button"
              onClick={() => {
                setFileName(sampleFileName);
                setStep(2);
              }}
              className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white"
            >
              <FileSpreadsheet className="ml-1.5 size-4" />
              استفاده از نمونه دمو
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setShowInstructions((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-slate-800"
            >
              راهنمای ستون‌های CSV (الگوی توربین)
              <span className="text-xs text-slate-500">
                {showInstructions ? "بستن" : "نمایش"}
              </span>
            </button>
            {showInstructions && (
              <div className="overflow-x-auto border-t border-slate-100">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-right font-medium">#</th>
                      <th className="px-3 py-2 text-right font-medium">ستون</th>
                      <th className="px-3 py-2 text-right font-medium">الزامی</th>
                      <th className="px-3 py-2 text-right font-medium">راهنما</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {importColumns.map((col) => (
                      <tr key={col.no}>
                        <td className="px-3 py-2 tabular-nums text-slate-500">
                          {toPersianDigits(col.no)}
                        </td>
                        <td className="px-3 py-2 font-medium text-slate-800">
                          {col.name}
                        </td>
                        <td className="px-3 py-2">
                          <Badge variant={col.required ? "danger" : "muted"}>
                            {col.required ? "بله" : "خیر"}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-xs text-slate-500">
                          {col.hint || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Panel>
      )}

      {step >= 2 && (
        <Panel
          title="مرحله ۲ · پیش‌نمایش"
          description={fileName ? `فایل: ${fileName}` : undefined}
          action={
            <div className="flex gap-2 text-xs">
              <Badge variant="success">معتبر: {formatNumber(validCount)}</Badge>
              <Badge variant={invalidCount ? "danger" : "muted"}>
                نامعتبر: {formatNumber(invalidCount)}
              </Badge>
            </div>
          }
          bodyClassName="space-y-4"
        >
          <div className="overflow-x-auto rounded-lg border border-slate-100">
            {mode === "products" ? (
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 text-right font-medium">نام</th>
                    <th className="px-3 py-2.5 text-right font-medium">SKU</th>
                    <th className="px-3 py-2.5 text-right font-medium">برند</th>
                    <th className="px-3 py-2.5 text-right font-medium">دسته</th>
                    <th className="px-3 py-2.5 text-right font-medium">خرید</th>
                    <th className="px-3 py-2.5 text-right font-medium">فروش</th>
                    <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(productRows ?? []).map((row) => (
                    <tr
                      key={row.id}
                      className={row.valid ? undefined : "bg-rose-50/50"}
                    >
                      <td className="px-3 py-2.5">{row.name || "—"}</td>
                      <td className="px-3 py-2.5 font-mono text-xs">{row.sku}</td>
                      <td className="px-3 py-2.5">{row.brand}</td>
                      <td className="px-3 py-2.5">{row.category}</td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatMoney(row.purchasePrice, false)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatMoney(row.sellPrice, false)}
                      </td>
                      <td className="px-3 py-2.5">
                        {row.valid ? (
                          <Badge variant="success">آماده</Badge>
                        ) : (
                          <Badge variant="danger">
                            <span className="inline-flex items-center gap-1">
                              <AlertCircle className="size-3" />
                              {row.error}
                            </span>
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 text-right font-medium">SKU</th>
                    <th className="px-3 py-2.5 text-right font-medium">کالا</th>
                    <th className="px-3 py-2.5 text-right font-medium">محل</th>
                    <th className="px-3 py-2.5 text-right font-medium">تعداد</th>
                    <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(stockRows ?? []).map((row) => (
                    <tr
                      key={row.id}
                      className={row.valid ? undefined : "bg-rose-50/50"}
                    >
                      <td className="px-3 py-2.5 font-mono text-xs">{row.sku}</td>
                      <td className="px-3 py-2.5">{row.name}</td>
                      <td className="px-3 py-2.5">{row.location}</td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {formatNumber(row.quantity)}
                      </td>
                      <td className="px-3 py-2.5">
                        {row.valid ? (
                          <Badge variant="success">آماده</Badge>
                        ) : (
                          <Badge variant="danger">{row.error}</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {step === 2 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setFileName(null);
                }}
                className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm"
              >
                انتخاب مجدد
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(true);
                  setStep(3);
                  setToast(`${formatNumber(validCount)} ردیف وارد شد`);
                  window.setTimeout(() => setToast(null), 2200);
                }}
                className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white"
              >
                تأیید ورود
              </button>
            </div>
          )}
        </Panel>
      )}

      {step === 3 && confirmed && (
        <Panel title="مرحله ۳ · نتیجه">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4">
            <CheckCircle2 className="mt-0.5 size-5 text-emerald-700" />
            <div>
              <p className="text-sm font-semibold text-emerald-900">
                ورود با موفقیت انجام شد
              </p>
              <p className="mt-1 text-sm text-emerald-800">
                {formatNumber(validCount)} ردیف معتبر ثبت شد
                {invalidCount > 0
                  ? ` و ${formatNumber(invalidCount)} ردیف رد شد.`
                  : "."}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <HeaderButton href="/products">مشاهده کالاها</HeaderButton>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setFileName(null);
                setConfirmed(false);
              }}
              className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              ورود فایل جدید
            </button>
          </div>
        </Panel>
      )}

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
