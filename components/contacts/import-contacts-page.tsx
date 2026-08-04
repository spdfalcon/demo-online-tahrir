"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
  AlertCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { importPreviewRows } from "@/lib/data/import-preview";
import { formatNumber, toPersianDigits } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type Step = 1 | 2 | 3;

/** ستون‌های الگوی توربین (خلاصه‌شده برای دمو) */
const importColumns = [
  { no: 1, name: "نوع مخاطب", required: true, hint: "1=مشتری · 2=تأمین‌کننده · 3=هر دو" },
  { no: 2, name: "پیشوند", required: false, hint: "اختیاری" },
  { no: 3, name: "نام", required: true, hint: "" },
  { no: 4, name: "نام میانی", required: false, hint: "" },
  { no: 5, name: "نام خانوادگی", required: false, hint: "" },
  { no: 6, name: "نام کسب‌وکار", required: false, hint: "برای تأمین‌کننده الزامی" },
  { no: 7, name: "کد مشتری", required: false, hint: "خالی = تولید خودکار" },
  { no: 8, name: "کد مالیاتی", required: false, hint: "" },
  { no: 9, name: "موجودی اولیه", required: false, hint: "" },
  { no: 10, name: "شرایط پرداخت", required: false, hint: "" },
  { no: 11, name: "دوره پرداخت", required: false, hint: "روز / ماه" },
  { no: 12, name: "محدودیت اعتبار", required: false, hint: "" },
  { no: 13, name: "ایمیل", required: false, hint: "" },
  { no: 14, name: "موبایل", required: true, hint: "" },
  { no: 15, name: "شماره جایگزین", required: false, hint: "" },
  { no: 16, name: "تلفن ثابت", required: false, hint: "" },
  { no: 17, name: "شهر", required: false, hint: "" },
  { no: 18, name: "استان", required: false, hint: "" },
  { no: 19, name: "کشور", required: false, hint: "" },
  { no: 20, name: "آدرس 1", required: false, hint: "" },
  { no: 21, name: "آدرس 2", required: false, hint: "" },
  { no: 22, name: "کد پستی", required: false, hint: "" },
  { no: 23, name: "تاریخ ایجاد", required: false, hint: "Y-m-d" },
  { no: 24, name: "کانال / گروه", required: false, hint: "آنلاین · حضوری · عمده" },
  { no: 25, name: "محل / شعبه", required: false, hint: "LOC-ON · LOC-VN · ..." },
] as const;

export function ImportContactsPage() {
  const [step, setStep] = useState<Step>(1);
  const [fileName, setFileName] = useState<string | null>(null);
  const [importType, setImportType] = useState<"customer" | "supplier" | "both">(
    "both",
  );
  const [confirmed, setConfirmed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showInstructions, setShowInstructions] = useState(true);

  const rows = useMemo(() => {
    if (importType === "both") return importPreviewRows;
    return importPreviewRows.filter((row) => row.type === importType);
  }, [importType]);

  const validCount = rows.filter((row) => row.valid).length;
  const invalidCount = rows.length - validCount;

  const onFakeUpload = () => {
    setFileName("contacts-online-tahrir.csv");
    setStep(2);
    setConfirmed(false);
  };

  const onConfirm = () => {
    setConfirmed(true);
    setStep(3);
    setToast(`${formatNumber(validCount)} مخاطب با موفقیت وارد شد`);
    window.setTimeout(() => setToast(null), 2500);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="وارد کردن مخاطبین"
        description="ورود دسته‌ای مشتریان و تأمین‌کنندگان — سازگار با الگوی توربین + کانال آنلاین/حضوری"
        actions={
          <HeaderButton href="/contacts?type=customer" variant="secondary">
            بازگشت به مخاطبین
          </HeaderButton>
        }
      />

      <ol className="grid gap-2 sm:grid-cols-3">
        {[
          ["1", "انتخاب فایل"],
          ["2", "پیش‌نمایش و بررسی"],
          ["3", "تأیید نهایی"],
        ].map(([num, label], index) => {
          const current = (index + 1) as Step;
          const active = step === current;
          const done = step > current;
          return (
            <li
              key={num}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-3 py-3 text-sm",
                active
                  ? "border-teal-600 bg-teal-50 text-teal-900"
                  : done
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-white text-slate-500",
              )}
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-white/80 text-xs font-semibold">
                {toPersianDigits(num)}
              </span>
              {label}
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <>
          <Panel title="مرحله ۱ · فایل ورودی" bodyClassName="space-y-4">
            <div className="flex flex-wrap gap-2">
              <label className="text-sm text-slate-600">نوع ورود:</label>
              <select
                value={importType}
                onChange={(e) =>
                  setImportType(
                    e.target.value as "customer" | "supplier" | "both",
                  )
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="both">مشتری و تأمین‌کننده</option>
                <option value="customer">فقط مشتری</option>
                <option value="supplier">فقط تأمین‌کننده</option>
              </select>
            </div>

            <button
              type="button"
              onClick={onFakeUpload}
              className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center transition hover:border-teal-500 hover:bg-teal-50/40"
            >
              <div className="flex size-12 items-center justify-center rounded-full bg-white shadow-sm">
                <Upload className="size-5 text-teal-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800">
                  فایل CSV را انتخاب کنید یا اینجا رها کنید
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  حداکثر ۵ مگابایت · ترتیب ستون‌ها مطابق دستورالعمل زیر
                </p>
              </div>
            </button>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setToast("فایل الگو contacts-template.csv دانلود شد")
                }
                className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Download className="ml-1.5 size-4" />
                دانلود فایل الگو
              </button>
              <button
                type="button"
                onClick={onFakeUpload}
                className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"
              >
                <FileSpreadsheet className="ml-1.5 size-4" />
                استفاده از فایل نمونه دمو
              </button>
            </div>
          </Panel>

          <Panel
            title="دستورالعمل‌ها"
            description="قبل از وارد کردن فایل، ترتیب ستون‌ها را رعایت کنید"
            action={
              <button
                type="button"
                onClick={() => setShowInstructions((v) => !v)}
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                {showInstructions ? "بستن" : "نمایش"}
              </button>
            }
            bodyClassName={showInstructions ? "p-0" : "hidden"}
          >
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 text-right font-medium">ستون</th>
                    <th className="px-3 py-2.5 text-right font-medium">نام</th>
                    <th className="px-3 py-2.5 text-right font-medium">الزام</th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      دستورالعمل
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {importColumns.map((col) => (
                    <tr key={col.no}>
                      <td className="px-3 py-2 tabular-nums text-slate-500">
                        {toPersianDigits(String(col.no))}
                      </td>
                      <td className="px-3 py-2 font-medium text-slate-800">
                        {col.name}
                      </td>
                      <td className="px-3 py-2">
                        <Badge variant={col.required ? "warning" : "muted"}>
                          {col.required ? "اجباری" : "اختیاری"}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-slate-600">{col.hint || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      )}

      {step >= 2 && (
        <Panel
          title="مرحله ۲ · پیش‌نمایش داده‌ها"
          description={
            fileName
              ? `فایل: ${fileName}`
              : "ردیف‌های نمونه برای بررسی"
          }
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
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 text-right font-medium">نام</th>
                  <th className="px-3 py-2.5 text-right font-medium">موبایل</th>
                  <th className="px-3 py-2.5 text-right font-medium">نوع</th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    گروه / دسته
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">
                    کانال / شهر
                  </th>
                  <th className="px-3 py-2.5 text-right font-medium">محل</th>
                  <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className={
                      row.valid ? "hover:bg-slate-50/80" : "bg-rose-50/40"
                    }
                  >
                    <td className="px-3 py-2.5 font-medium text-slate-800">
                      {row.name}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-700">
                      {toPersianDigits(row.mobile)}
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge
                        variant={row.type === "customer" ? "info" : "warning"}
                      >
                        {row.type === "customer" ? "مشتری" : "تأمین‌کننده"}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {row.groupOrCategory}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {row.channelOrCity}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{row.location}</td>
                    <td className="px-3 py-2.5">
                      {row.valid ? (
                        <Badge variant="success">آماده ورود</Badge>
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
          </div>

          {step === 2 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setFileName(null);
                }}
                className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                انتخاب مجدد فایل
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={validCount === 0}
                className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                تأیید و ورود {formatNumber(validCount)} ردیف معتبر
              </button>
            </div>
          )}
        </Panel>
      )}

      {step === 3 && confirmed && (
        <Panel title="مرحله ۳ · نتیجه ورود" bodyClassName="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4">
            <CheckCircle2 className="mt-0.5 size-5 text-emerald-700" />
            <div>
              <p className="text-sm font-semibold text-emerald-900">
                ورود مخاطبین انجام شد
              </p>
              <p className="mt-1 text-sm text-emerald-800">
                {formatNumber(validCount)} ردیف معتبر ثبت شد
                {invalidCount > 0
                  ? ` و ${formatNumber(invalidCount)} ردیف به‌دلیل خطا رد شد.`
                  : "."}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <HeaderButton href="/contacts?type=customer">
              مشاهده مشتریان
            </HeaderButton>
            <HeaderButton href="/contacts?type=supplier" variant="secondary">
              مشاهده تأمین‌کنندگان
            </HeaderButton>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setFileName(null);
                setConfirmed(false);
              }}
              className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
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
