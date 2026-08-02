"use client";

import Link from "next/link";
import {
  ArrowLeftRight,
  BookOpen,
  ClipboardList,
  Home,
  Package,
  Radio,
  ShoppingCart,
  Store,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";

const shortcuts = [
  {
    title: "خانه",
    href: "/",
    icon: Home,
    note: "KPI چندکاناله و موجودی بحرانی",
  },
  {
    title: "صندوق POS",
    href: "/pos/create",
    icon: ShoppingCart,
    note: "فروش حضوری تمام‌صفحه",
  },
  {
    title: "انتقال موجودی",
    href: "/stock-transfers",
    icon: ArrowLeftRight,
    note: "انبار مرکزی → شعب",
  },
  {
    title: "سفارش‌ها / فروش",
    href: "/sells",
    icon: Package,
    note: "آنلاین، حضوری، عمده",
  },
  {
    title: "محموله‌ها",
    href: "/shipments",
    icon: Store,
    note: "پیگیری ارسال سفارش آنلاین",
  },
  {
    title: "گزارش سود / زیان",
    href: "/reports/profit-loss",
    icon: ClipboardList,
    note: "تفکیک کانال فروش",
  },
  {
    title: "خزانه",
    href: "/account/account",
    icon: Wallet,
    note: "صندوق شعب و درگاه آنلاین",
  },
  {
    title: "CRM",
    href: "/crm/dashboard",
    icon: Radio,
    note: "تیکت و پیگیری مشتریان",
  },
  {
    title: "مستندات API",
    href: "/docs",
    icon: BookOpen,
    note: "یکپارچه‌سازی سایت",
  },
];

const demoSteps = [
  "از فیلتر بالای صفحه، «شعبه ونک» را انتخاب کنید و تغییر KPIها را نشان دهید.",
  "به خانه بروید و سهم کانال آنلاین / حضوری / عمده را توضیح دهید.",
  "کالای کم‌موجودی را باز کنید و یک انتقال از انبار مرکزی نشان دهید.",
  "صفحه POS را باز کنید و یک فروش حضوری ثبت‌نمایشی انجام دهید.",
  "از فروش‌ها یک سفارش آنلاین و محموله مرتبط را نشان دهید.",
  "گزارش سود/زیان و فروش را با فیلتر کانال مرور کنید.",
  "در CRM یک تیکت پشتیبانی آنلاین باز کنید.",
  "در تنظیمات، محل‌های کسب‌وکار را نشان دهید.",
];

export function GettingStartedPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="شروع سریع"
        description="میانبرهای منو و مسیر ۵ دقیقه‌ای ارائه دموی آنلاین تحریر"
      />

      <Panel title="میانبرهای پرکاربرد">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 transition hover:border-teal-300 hover:bg-teal-50/40"
              >
                <div className="flex items-start gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm ring-1 ring-slate-100">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 group-hover:text-teal-800">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{item.note}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </Panel>

      <Panel
        title="سناریوی ارائه ۵ دقیقه‌ای"
        description="ترتیب پیشنهادی روایت برای دمو رسمی"
      >
        <ol className="space-y-3">
          {demoSteps.map((step, index) => (
            <li
              key={step}
              className="flex gap-3 rounded-xl border border-slate-100 px-3 py-3 text-sm text-slate-700"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-semibold text-white">
                {index + 1}
              </span>
              <span className="leading-6">{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-slate-500">
          نسخه کامل متن ارائه در فایل{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5">DEMO_SCRIPT.md</code>{" "}
          ریشه پروژه موجود است.
        </p>
      </Panel>

      <Panel title="نکته فیلتر سراسری">
        <p className="text-sm leading-7 text-slate-600">
          فیلترهای «محل»، «کانال» و «بازه تاریخ» در هدر روی اکثر صفحات لیست و
          گزارش اثر می‌گذارند. اگر جدول خالی شد، ابتدا فیلتر را روی «همه محل‌ها /
          همه کانال‌ها / این ماه» برگردانید.
        </p>
      </Panel>
    </div>
  );
}
