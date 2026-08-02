"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { businessSettings } from "@/lib/data/settings";

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

export function BusinessSettingsPage() {
  const [form, setForm] = useState(businessSettings);
  const [toast, setToast] = useState<string | null>(null);

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="تنظیمات کسب‌وکار"
        description="هویت برند آنلاین تحریر، ارز، سال مالی و سیاست فروش آنلاین"
        actions={
          <HeaderButton
            onClick={() => {
              setToast("تنظیمات کسب‌وکار ذخیره شد (دمو)");
              window.setTimeout(() => setToast(null), 2200);
            }}
          >
            ذخیره تغییرات
          </HeaderButton>
        }
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="هویت برند" className="xl:col-span-2">
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-xs text-slate-600">نام تجاری</span>
              <input
                className={field}
                value={form.tradeName}
                onChange={(e) => update("tradeName", e.target.value)}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs text-slate-600">نام حقوقی</span>
              <input
                className={field}
                value={form.legalName}
                onChange={(e) => update("legalName", e.target.value)}
              />
            </label>
            <label className="block text-sm md:col-span-2">
              <span className="mb-1 block text-xs text-slate-600">شعار</span>
              <input
                className={field}
                value={form.slogan}
                onChange={(e) => update("slogan", e.target.value)}
              />
            </label>
            <label className="block text-sm md:col-span-2">
              <span className="mb-1 block text-xs text-slate-600">
                سیاست فروش آنلاین
              </span>
              <textarea
                className="min-h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600"
                value={form.onlinePolicy}
                onChange={(e) => update("onlinePolicy", e.target.value)}
              />
            </label>
          </div>
        </Panel>

        <Panel title="پیش‌نمایش برند">
          <div className="flex flex-col items-center gap-3 rounded-xl bg-gradient-to-br from-teal-700 to-slate-800 px-4 py-8 text-center text-white">
            <div className="flex size-12 items-center justify-center rounded-xl bg-white/15">
              <Building2 className="size-6" />
            </div>
            <div>
              <p className="text-lg font-semibold">{form.tradeName}</p>
              <p className="mt-1 text-xs text-teal-50/90">{form.slogan}</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">{form.legalName}</p>
        </Panel>
      </div>

      <Panel title="مالی و پشتیبانی">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">ارز</span>
            <input
              className={field}
              value={form.currency}
              onChange={(e) => update("currency", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">منطقه زمانی</span>
            <input
              className={field}
              value={form.timezone}
              onChange={(e) => update("timezone", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">
              شروع سال مالی
            </span>
            <input
              className={field}
              value={form.fiscalYearStart}
              onChange={(e) => update("fiscalYearStart", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">شناسه ملی</span>
            <input
              className={field}
              value={form.taxId}
              onChange={(e) => update("taxId", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">تلفن پشتیبانی</span>
            <input
              className={field}
              value={form.supportPhone}
              onChange={(e) => update("supportPhone", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-slate-600">ایمیل پشتیبانی</span>
            <input
              className={field}
              value={form.supportEmail}
              onChange={(e) => update("supportEmail", e.target.value)}
            />
          </label>
        </div>
      </Panel>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
