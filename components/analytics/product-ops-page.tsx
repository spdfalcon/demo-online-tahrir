"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  FileDown,
  FileUp,
  MessageSquare,
  Package,
  Plus,
  Search,
  Tags,
  Truck,
} from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { HeaderButton, PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { Panel } from "@/components/ui/panel";
import {
  brandMap,
  brands,
  categories,
  categoryMap,
  variationTemplates,
} from "@/lib/data/catalog";
import {
  catalogProperties,
  productQuestions,
  productReviews,
  productSearchLogs,
  productTags,
  reviewStatusLabels,
  shippingClasses,
  taxClasses,
  variantRows,
  type ProductQuestion,
  type ProductReview,
} from "@/lib/data/analytics/product-ops";
import { getProductTotalStock, products } from "@/lib/data/products";
import { formatJalaliShort, formatMoney, formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type TabId =
  | "products"
  | "variants"
  | "reviews"
  | "questions"
  | "categories"
  | "brands"
  | "tags"
  | "search"
  | "properties"
  | "tax"
  | "shipping";

const TABS: Array<{ id: TabId; label: string; icon?: typeof Package }> = [
  { id: "products", label: "محصولات", icon: Package },
  { id: "variants", label: "متغیرها", icon: Tags },
  { id: "reviews", label: "نقدها", icon: MessageSquare },
  { id: "questions", label: "سوالات", icon: MessageSquare },
  { id: "categories", label: "دسته‌ها" },
  { id: "brands", label: "برندها" },
  { id: "tags", label: "برچسب‌ها", icon: Tags },
  { id: "search", label: "لاگ جستجو", icon: Search },
  { id: "properties", label: "ویژگی‌ها" },
  { id: "tax", label: "مالیات" },
  { id: "shipping", label: "ارسال", icon: Truck },
];

function Toolbar({
  query,
  onQuery,
  placeholder = "جستجو…",
  children,
}: {
  query: string;
  onQuery: (v: string) => void;
  placeholder?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <div className="relative min-w-[200px] flex-1">
        <Search className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
          className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-8 pl-3 text-sm"
        />
      </div>
      {children}
    </div>
  );
}

export function ProductOpsPage() {
  const [tab, setTab] = useState<TabId>("products");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [reviews, setReviews] = useState(productReviews);
  const [questions, setQuestions] = useState(productQuestions);
  const [answerId, setAnswerId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">(
    "all",
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const exportFake = (label: string) => showToast(`خروجی اکسل «${label}» شروع شد`);
  const importFake = () => showToast("ورود اکسل دریافت شد (نمایش دمو)");

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (activeFilter === "active" && p.status !== "active") return false;
      if (activeFilter === "inactive" && p.status !== "inactive") return false;
      const total = getProductTotalStock(p);
      if (stockFilter === "low" && !(total > 0 && total < p.minStock)) return false;
      if (stockFilter === "out" && total !== 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (brandMap[p.brandId]?.name ?? "").includes(query)
      );
    });
  }, [query, stockFilter, activeFilter]);

  const filteredVariants = useMemo(() => {
    const q = query.trim().toLowerCase();
    return variantRows.filter((v) => {
      if (activeFilter === "active" && !v.active) return false;
      if (activeFilter === "inactive" && v.active) return false;
      if (!q) return true;
      return (
        v.productName.toLowerCase().includes(q) ||
        v.sku.toLowerCase().includes(q) ||
        v.attributes.includes(query)
      );
    });
  }, [query, activeFilter]);

  const onTabChange = (id: TabId) => {
    setTab(id);
    setQuery("");
    setStockFilter("all");
    setActiveFilter("all");
  };

  const createLabel =
    tab === "categories"
      ? "دسته"
      : tab === "brands"
        ? "برند"
        : tab === "tags"
          ? "برچسب"
          : tab === "properties"
            ? "ویژگی"
            : tab === "tax"
              ? "کلاس مالیات"
              : tab === "shipping"
                ? "کلاس ارسال"
                : tab === "variants"
                  ? "متغیر"
                  : null;

  return (
    <div className="space-y-4">
      <PageHeader
        title="عملیات · کالاها"
        description="مدیریت کاتالوگ، متغیرها، نقد و سوال، برچسب و کلاس‌های مالیات/ارسال"
        actions={
          <>
            <HeaderButton href="/analytics/reports/products" variant="secondary">
              گزارش کالاها
            </HeaderButton>
            <HeaderButton variant="secondary" onClick={() => importFake()}>
              <FileUp className="ml-1.5 size-4" />
              ورود اکسل
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() => exportFake(TABS.find((t) => t.id === tab)?.label ?? "کالا")}
            >
              <FileDown className="ml-1.5 size-4" />
              خروجی اکسل
            </HeaderButton>
            {tab === "products" ? (
              <HeaderButton href="/products/create">
                <Plus className="ml-1.5 size-4" />
                افزودن کالا
              </HeaderButton>
            ) : createLabel ? (
              <HeaderButton
                onClick={() => {
                  setDraftName("");
                  setCreateOpen(true);
                }}
              >
                <Plus className="ml-1.5 size-4" />
                افزودن {createLabel}
              </HeaderButton>
            ) : null}
          </>
        }
      />

      <OpsTabs tabs={TABS} value={tab} onChange={onTabChange} />

      {tab === "products" && (
        <Panel
          title="محصولات"
          description={`${formatNumber(filteredProducts.length)} کالا`}
          action={
            <div className="flex flex-wrap gap-2">
              <HeaderButton href="/update-product-price" variant="secondary">
                بروزرسانی قیمت
              </HeaderButton>
              <HeaderButton href="/labels" variant="secondary">
                برچسب
              </HeaderButton>
              <HeaderButton href="/import-products" variant="secondary">
                وارد کردن
              </HeaderButton>
            </div>
          }
        >
          <Toolbar query={query} onQuery={setQuery} placeholder="نام، SKU یا برند…">
            <select
              className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
              value={activeFilter}
              onChange={(e) =>
                setActiveFilter(e.target.value as typeof activeFilter)
              }
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
            </select>
            <select
              className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
              value={stockFilter}
              onChange={(e) =>
                setStockFilter(e.target.value as typeof stockFilter)
              }
            >
              <option value="all">همه موجودی</option>
              <option value="low">موجودی کم</option>
              <option value="out">ناموجود</option>
            </select>
          </Toolbar>
          {filteredProducts.length === 0 ? (
            <EmptyState
              title="کالایی یافت نشد"
              description="فیلتر موجودی/وضعیت یا جستجو را تغییر دهید."
              action={
                <Link
                  href="/analytics/reports/products"
                  className="text-xs font-medium text-teal-700 hover:underline"
                >
                  مشاهده گزارش کالاها
                </Link>
              }
            />
          ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">SKU</th>
                  <th className="px-3 py-2 text-right font-medium">نام</th>
                  <th className="px-3 py-2 text-right font-medium">دسته</th>
                  <th className="px-3 py-2 text-right font-medium">برند</th>
                  <th className="px-3 py-2 text-right font-medium">موجودی</th>
                  <th className="px-3 py-2 text-right font-medium">قیمت</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="border-t border-slate-50 hover:bg-slate-50/80">
                    <td className="px-3 py-2 font-mono text-xs">{p.sku}</td>
                    <td className="px-3 py-2 font-medium">{p.name}</td>
                    <td className="px-3 py-2 text-slate-600">
                      {categoryMap[p.categoryId]?.name}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {brandMap[p.brandId]?.name}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatNumber(getProductTotalStock(p))}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatMoney(p.sellPrice, false)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge variant={p.status === "active" ? "success" : "muted"}>
                        {p.status === "active" ? "فعال" : "غیرفعال"}
                      </Badge>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-1">
                        <Link
                          href="/products/create"
                          className="text-xs text-teal-700 hover:underline"
                        >
                          تکثیر
                        </Link>
                        <button
                          type="button"
                          className="text-xs text-slate-500 hover:underline"
                          onClick={() => showToast("آمار بازدید صفر شد (دمو)")}
                        >
                          صفر آمار
                        </button>
                        <button
                          type="button"
                          className="text-xs text-rose-600 hover:underline"
                          onClick={() => showToast("حذف منطقی ثبت شد (دمو)")}
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </Panel>
      )}

      {tab === "variants" && (
        <Panel title="متغیرها" description={`${formatNumber(filteredVariants.length)} متغیر`}>
          <Toolbar query={query} onQuery={setQuery} placeholder="محصول، SKU یا ویژگی…">
            <select
              className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
              value={activeFilter}
              onChange={(e) =>
                setActiveFilter(e.target.value as typeof activeFilter)
              }
            >
              <option value="all">همه</option>
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
            </select>
            <Link href="/variation-templates" className="text-xs text-teal-700 hover:underline">
              قالب تنوع‌ها
            </Link>
          </Toolbar>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead className="border-b border-slate-100 text-slate-500">
                <tr>
                  <th className="px-2 py-2 text-right font-medium">SKU</th>
                  <th className="px-2 py-2 text-right font-medium">محصول</th>
                  <th className="px-2 py-2 text-right font-medium">ویژگی‌ها</th>
                  <th className="px-2 py-2 text-right font-medium">قیمت</th>
                  <th className="px-2 py-2 text-right font-medium">تخفیف</th>
                  <th className="px-2 py-2 text-right font-medium">نهایی</th>
                  <th className="px-2 py-2 text-right font-medium">موجودی</th>
                  <th className="px-2 py-2 text-right font-medium">فعال</th>
                </tr>
              </thead>
              <tbody>
                {filteredVariants.map((v) => (
                  <tr key={v.id} className="border-t border-slate-50">
                    <td className="px-2 py-2 font-mono">{v.sku}</td>
                    <td className="max-w-[140px] truncate px-2 py-2">{v.productName}</td>
                    <td className="px-2 py-2 text-slate-600">{v.attributes}</td>
                    <td className="px-2 py-2 tabular-nums">{formatMoney(v.price, false)}</td>
                    <td className="px-2 py-2 tabular-nums">{formatMoney(v.discount, false)}</td>
                    <td className="px-2 py-2 tabular-nums font-medium">
                      {formatMoney(v.finalPrice, false)}
                    </td>
                    <td className="px-2 py-2 tabular-nums">{formatNumber(v.stock)}</td>
                    <td className="px-2 py-2">
                      {v.active ? (
                        <Badge variant="success">بله</Badge>
                      ) : (
                        <Badge variant="muted">خیر</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "reviews" && (
        <Panel title="نقدها" description={`${formatNumber(reviews.length)} نظر`}>
          <Toolbar query={query} onQuery={setQuery} placeholder="محصول یا کاربر…" />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">محصول</th>
                  <th className="px-3 py-2 text-right font-medium">کاربر</th>
                  <th className="px-3 py-2 text-right font-medium">امتیاز</th>
                  <th className="px-3 py-2 text-right font-medium">متن</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {reviews
                  .filter((r) => {
                    const q = query.trim();
                    if (!q) return true;
                    return r.productName.includes(q) || r.user.includes(q) || r.body.includes(q);
                  })
                  .map((r) => (
                    <tr key={r.id} className="border-t border-slate-50">
                      <td className="max-w-[140px] truncate px-3 py-2">{r.productName}</td>
                      <td className="px-3 py-2 text-slate-600">{r.user}</td>
                      <td className="px-3 py-2 tabular-nums">{formatNumber(r.rating)}</td>
                      <td className="max-w-[220px] truncate px-3 py-2 text-slate-600">
                        {r.body}
                      </td>
                      <td className="px-3 py-2">
                        <Badge
                          variant={
                            r.status === "approved"
                              ? "success"
                              : r.status === "pending"
                                ? "warning"
                                : "danger"
                          }
                        >
                          {reviewStatusLabels[r.status]}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-xs tabular-nums">
                        {formatJalaliShort(r.createdAt)}
                      </td>
                      <td className="px-3 py-2">
                        <select
                          className="h-8 rounded-md border border-slate-200 bg-white px-1 text-xs"
                          value={r.status}
                          onChange={(e) => {
                            const status = e.target.value as ProductReview["status"];
                            setReviews((prev) =>
                              prev.map((row) =>
                                row.id === r.id ? { ...row, status } : row,
                              ),
                            );
                            showToast("وضعیت نقد به‌روز شد (دمو)");
                          }}
                        >
                          <option value="pending">در انتظار</option>
                          <option value="approved">تایید</option>
                          <option value="rejected">رد</option>
                        </select>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "questions" && (
        <Panel title="سوالات" description={`${formatNumber(questions.length)} سوال`}>
          <Toolbar query={query} onQuery={setQuery} placeholder="محصول یا سوال…" />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">محصول</th>
                  <th className="px-3 py-2 text-right font-medium">کاربر</th>
                  <th className="px-3 py-2 text-right font-medium">سوال</th>
                  <th className="px-3 py-2 text-right font-medium">پاسخ</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {questions
                  .filter((qrow) => {
                    const q = query.trim();
                    if (!q) return true;
                    return (
                      qrow.productName.includes(q) ||
                      qrow.question.includes(q) ||
                      qrow.user.includes(q)
                    );
                  })
                  .map((qrow) => (
                    <tr key={qrow.id} className="border-t border-slate-50">
                      <td className="max-w-[120px] truncate px-3 py-2">{qrow.productName}</td>
                      <td className="px-3 py-2 text-slate-600">{qrow.user}</td>
                      <td className="max-w-[180px] truncate px-3 py-2">{qrow.question}</td>
                      <td className="max-w-[180px] truncate px-3 py-2 text-slate-500">
                        {qrow.answer ?? "—"}
                      </td>
                      <td className="px-3 py-2">
                        <Badge variant={qrow.status === "answered" ? "success" : "warning"}>
                          {qrow.status === "answered" ? "پاسخ‌داده‌شده" : "باز"}
                        </Badge>
                      </td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          className="text-xs text-teal-700 hover:underline"
                          onClick={() => {
                            setAnswerId(qrow.id);
                            setAnswerText(qrow.answer ?? "");
                          }}
                        >
                          پاسخ / ویرایش
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "categories" && (
        <SimpleCatalogTable
          title="دسته‌ها"
          query={query}
          onQuery={setQuery}
          rows={categories.map((c) => ({
            id: c.id,
            name: c.name,
            extra: c.description ?? "—",
            count: products.filter((p) => p.categoryId === c.id).length,
            status: c.status,
          }))}
          extraLabel="توضیح"
        />
      )}

      {tab === "brands" && (
        <SimpleCatalogTable
          title="برندها"
          query={query}
          onQuery={setQuery}
          rows={brands.map((b) => ({
            id: b.id,
            name: b.name,
            extra: b.country ?? "—",
            count: products.filter((p) => p.brandId === b.id).length,
            status: b.status,
          }))}
          extraLabel="کشور"
        />
      )}

      {tab === "tags" && (
        <SimpleCatalogTable
          title="برچسب‌ها"
          query={query}
          onQuery={setQuery}
          rows={productTags.map((t) => ({
            id: t.id,
            name: t.name,
            extra: t.slug,
            count: t.productCount,
            status: t.status,
          }))}
          extraLabel="اسلاگ"
        />
      )}

      {tab === "search" && (
        <Panel title="لاگ جستجو" description={`${formatNumber(productSearchLogs.length)} عبارت`}>
          <Toolbar query={query} onQuery={setQuery} placeholder="عبارت جستجو…" />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">عبارت</th>
                  <th className="px-3 py-2 text-right font-medium">محصول مرتبط</th>
                  <th className="px-3 py-2 text-right font-medium">کاربر</th>
                  <th className="px-3 py-2 text-right font-medium">نتایج</th>
                  <th className="px-3 py-2 text-right font-medium">تاریخ</th>
                </tr>
              </thead>
              <tbody>
                {productSearchLogs
                  .filter((row) => {
                    const q = query.trim();
                    if (!q) return true;
                    return (
                      row.term.includes(q) ||
                      (row.productName ?? "").includes(q) ||
                      row.user.includes(q)
                    );
                  })
                  .map((row) => (
                    <tr key={row.id} className="border-t border-slate-50">
                      <td className="px-3 py-2 font-medium">{row.term}</td>
                      <td className="px-3 py-2 text-slate-600">
                        {row.productName ?? "—"}
                      </td>
                      <td className="px-3 py-2 text-slate-600">{row.user}</td>
                      <td className="px-3 py-2 tabular-nums">
                        {formatNumber(row.resultsCount)}
                      </td>
                      <td className="px-3 py-2 text-xs tabular-nums">
                        {formatJalaliShort(row.createdAt)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "properties" && (
        <div className="space-y-4">
          <Panel title="ویژگی‌ها" description="ویژگی‌های کاتالوگ و متغیر">
            <Toolbar query={query} onQuery={setQuery} />
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="border-b border-slate-100 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-right font-medium">نام</th>
                    <th className="px-3 py-2 text-right font-medium">نوع</th>
                    <th className="px-3 py-2 text-right font-medium">مقادیر</th>
                    <th className="px-3 py-2 text-right font-medium">روی متغیر</th>
                    <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {catalogProperties
                    .filter((p) => !query.trim() || p.name.includes(query.trim()))
                    .map((p) => (
                      <tr key={p.id} className="border-t border-slate-50">
                        <td className="px-3 py-2 font-medium">{p.name}</td>
                        <td className="px-3 py-2 text-slate-600">{p.type}</td>
                        <td className="px-3 py-2 text-slate-600">{p.values}</td>
                        <td className="px-3 py-2">
                          {p.usedOnVariants ? "بله" : "خیر"}
                        </td>
                        <td className="px-3 py-2">
                          <Badge variant={p.status === "active" ? "success" : "muted"}>
                            {p.status === "active" ? "فعال" : "غیرفعال"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Panel>
          <Panel
            title="قالب‌های تنوع"
            description="از صفحه تنوع‌ها"
            action={
              <Link href="/variation-templates" className="text-xs text-teal-700 hover:underline">
                مدیریت کامل
              </Link>
            }
          >
            <ul className="grid gap-2 sm:grid-cols-2">
              {variationTemplates.map((v) => (
                <li
                  key={v.id}
                  className="rounded-lg border border-slate-100 px-3 py-2 text-sm"
                >
                  <span className="font-medium">{v.name}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {v.values.join("، ")}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}

      {tab === "tax" && (
        <Panel title="کلاس‌های مالیات" description="نرخ اعمال‌شده روی کالا">
          <Toolbar query={query} onQuery={setQuery} />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">نام</th>
                  <th className="px-3 py-2 text-right font-medium">نرخ</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                  <th className="px-3 py-2 text-right font-medium">لینک</th>
                </tr>
              </thead>
              <tbody>
                {taxClasses
                  .filter((t) => !query.trim() || t.name.includes(query.trim()))
                  .map((t) => (
                    <tr key={t.id} className="border-t border-slate-50">
                      <td className="px-3 py-2 font-medium">{t.name}</td>
                      <td className="px-3 py-2 tabular-nums">{formatNumber(t.rate)}٪</td>
                      <td className="px-3 py-2">
                        <Badge variant={t.status === "active" ? "success" : "muted"}>
                          {t.status === "active" ? "فعال" : "غیرفعال"}
                        </Badge>
                      </td>
                      <td className="px-3 py-2">
                        <Link href="/tax-rates" className="text-xs text-teal-700 hover:underline">
                          نرخ مالیات
                        </Link>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "shipping" && (
        <Panel title="کلاس‌های ارسال" description="هزینه پایه ارسال کالا">
          <Toolbar query={query} onQuery={setQuery} />
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">نام</th>
                  <th className="px-3 py-2 text-right font-medium">هزینه</th>
                  <th className="px-3 py-2 text-right font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {shippingClasses
                  .filter((s) => !query.trim() || s.name.includes(query.trim()))
                  .map((s) => (
                    <tr key={s.id} className="border-t border-slate-50">
                      <td className="px-3 py-2 font-medium">{s.name}</td>
                      <td className="px-3 py-2 tabular-nums">
                        {formatMoney(s.cost, false)}
                      </td>
                      <td className="px-3 py-2">
                        <Badge variant={s.status === "active" ? "success" : "muted"}>
                          {s.status === "active" ? "فعال" : "غیرفعال"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            گردش موجودی در{" "}
            <Link href="/analytics/ops/warehouse" className="text-teal-700 hover:underline">
              عملیات انبار
            </Link>{" "}
            مدیریت می‌شود.
          </p>
        </Panel>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={createLabel ? `افزودن ${createLabel}` : "افزودن"}
      >
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">نام</span>
            <input
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
              placeholder="نام را وارد کنید"
            />
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="h-9 rounded-lg border border-slate-200 px-3 text-sm"
              onClick={() => setCreateOpen(false)}
            >
              انصراف
            </button>
            <button
              type="button"
              className="h-9 rounded-lg bg-teal-700 px-3 text-sm text-white"
              onClick={() => {
                setCreateOpen(false);
                showToast(`${createLabel ?? "مورد"} «${draftName || "بدون نام"}» ثبت شد (دمو)`);
              }}
            >
              ذخیره
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={answerId !== null}
        onClose={() => setAnswerId(null)}
        title="پاسخ به سوال"
      >
        <div className="space-y-3">
          <textarea
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-slate-200 p-3 text-sm"
            placeholder="پاسخ خود را بنویسید"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="h-9 rounded-lg border border-slate-200 px-3 text-sm"
              onClick={() => setAnswerId(null)}
            >
              انصراف
            </button>
            <button
              type="button"
              className="h-9 rounded-lg bg-teal-700 px-3 text-sm text-white"
              onClick={() => {
                if (!answerId) return;
                setQuestions((prev) =>
                  prev.map((q): ProductQuestion =>
                    q.id === answerId
                      ? { ...q, answer: answerText, status: "answered" }
                      : q,
                  ),
                );
                setAnswerId(null);
                showToast("پاسخ ذخیره شد (دمو)");
              }}
            >
              ذخیره پاسخ
            </button>
          </div>
        </div>
      </Modal>

      {toast && (
        <div className="fixed bottom-6 left-6 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function SimpleCatalogTable({
  title,
  query,
  onQuery,
  rows,
  extraLabel,
}: {
  title: string;
  query: string;
  onQuery: (v: string) => void;
  rows: Array<{
    id: string;
    name: string;
    extra: string;
    count: number;
    status: string;
  }>;
  extraLabel: string;
}) {
  const filtered = rows.filter((r) => {
    const q = query.trim();
    if (!q) return true;
    return r.name.includes(q) || r.extra.includes(q);
  });

  return (
    <Panel title={title} description={`${formatNumber(filtered.length)} مورد`}>
      <Toolbar query={query} onQuery={onQuery} />
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="border-b border-slate-100 text-xs text-slate-500">
            <tr>
              <th className="px-3 py-2 text-right font-medium">نام</th>
              <th className="px-3 py-2 text-right font-medium">{extraLabel}</th>
              <th className="px-3 py-2 text-right font-medium">تعداد کالا</th>
              <th className="px-3 py-2 text-right font-medium">وضعیت</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-t border-slate-50">
                <td className="px-3 py-2 font-medium">{r.name}</td>
                <td className="px-3 py-2 text-slate-600">{r.extra}</td>
                <td className="px-3 py-2 tabular-nums">{formatNumber(r.count)}</td>
                <td className="px-3 py-2">
                  <Badge
                    variant={r.status === "active" ? "success" : "muted"}
                    className={cn(r.status !== "active" && "opacity-80")}
                  >
                    {r.status === "active" ? "فعال" : "غیرفعال"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
