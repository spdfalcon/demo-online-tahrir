"use client";

import { useMemo, useState } from "react";
import {
  Eye,
  Plus,
  Receipt,
  Search,
  Wallet,
  Clock3,
  Layers3,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getLocationName } from "@/lib/data/locations";
import {
  expenseCategories,
  expensePaymentMethodLabels,
  expenseStatusLabels,
  expenses,
  getExpenseCategoryName,
  getMonthExpenseTotal,
} from "@/lib/data/expenses";
import type { Expense, ExpenseStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliDateTime,
  formatJalaliShort,
  formatMoney,
  formatNumber,
} from "@/lib/utils/format";

const statusVariant: Record<ExpenseStatus, "success" | "warning" | "muted"> = {
  paid: "success",
  pending: "warning",
  cancelled: "muted",
};

export function ExpensesPage() {
  const { locationId } = useWorkspace();
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [status, setStatus] = useState<ExpenseStatus | "all">("all");
  const [selected, setSelected] = useState<Expense | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expenses
      .filter((expense) => {
        if (locationId !== "all" && expense.locationId !== locationId) {
          return false;
        }
        if (categoryId !== "all" && expense.categoryId !== categoryId) {
          return false;
        }
        if (status !== "all" && expense.paymentStatus !== status) return false;
        if (!q) return true;
        return (
          expense.refNo.toLowerCase().includes(q) ||
          expense.title.toLowerCase().includes(q) ||
          expense.paidTo?.toLowerCase().includes(q) ||
          expense.createdBy.toLowerCase().includes(q) ||
          getExpenseCategoryName(expense.categoryId).includes(query.trim())
        );
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [locationId, categoryId, status, query]);

  const stats = useMemo(() => {
    const monthTotal = getMonthExpenseTotal(filtered);
    const paid = filtered
      .filter((item) => item.paymentStatus === "paid")
      .reduce((sum, item) => sum + item.amount, 0);
    const pending = filtered.filter(
      (item) => item.paymentStatus === "pending",
    );
    const pendingAmount = pending.reduce((sum, item) => sum + item.amount, 0);
    const topCategory = expenseCategories
      .map((category) => ({
        id: category.id,
        name: category.name,
        total: filtered
          .filter(
            (item) =>
              item.categoryId === category.id &&
              item.paymentStatus !== "cancelled",
          )
          .reduce((sum, item) => sum + item.amount, 0),
      }))
      .sort((a, b) => b.total - a.total)[0];
    return {
      count: filtered.length,
      monthTotal,
      paid,
      pendingCount: pending.length,
      pendingAmount,
      topCategory,
    };
  }, [filtered]);

  const byCategory = useMemo(() => {
    return expenseCategories
      .map((category) => {
        const items = filtered.filter(
          (item) =>
            item.categoryId === category.id &&
            item.paymentStatus !== "cancelled",
        );
        return {
          id: category.id,
          name: category.name,
          count: items.length,
          total: items.reduce((sum, item) => sum + item.amount, 0),
        };
      })
      .filter((item) => item.count > 0)
      .sort((a, b) => b.total - a.total);
  }, [filtered]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="هزینه‌ها"
        description="ثبت و پیگیری هزینه‌های عملیاتی به‌تفکیک شعبه و دسته"
        actions={
          <>
            <HeaderButton href="/expense-categories" variant="secondary">
              دسته‌های هزینه
            </HeaderButton>
            <HeaderButton href="/expenses/create">
              <Plus className="ml-1.5 size-4" />
              افزودن هزینه
            </HeaderButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="هزینه ماه جاری"
          value={formatMoney(stats.monthTotal)}
          hint={`${formatNumber(stats.count)} سند`}
          icon={Receipt}
          accent="teal"
        />
        <StatCard
          title="پرداخت‌شده"
          value={formatMoney(stats.paid)}
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          title="در انتظار پرداخت"
          value={formatMoney(stats.pendingAmount)}
          hint={`${formatNumber(stats.pendingCount)} سند باز`}
          icon={Clock3}
          accent="amber"
        />
        <StatCard
          title="بیشترین دسته"
          value={stats.topCategory?.name ?? "—"}
          hint={
            stats.topCategory
              ? formatMoney(stats.topCategory.total)
              : "بدون داده"
          }
          icon={Layers3}
          accent="slate"
        />
      </div>

      {byCategory.length > 0 && (
        <Panel title="خلاصه ماهانه به‌تفکیک دسته" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 text-right font-medium">دسته</th>
                  <th className="px-3 py-2.5 text-right font-medium">تعداد</th>
                  <th className="px-3 py-2.5 text-right font-medium">مبلغ</th>
                  <th className="px-3 py-2.5 text-right font-medium">سهم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {byCategory.map((row) => {
                  const share =
                    stats.monthTotal > 0
                      ? Math.round((row.total / stats.monthTotal) * 100)
                      : 0;
                  return (
                    <tr key={row.id}>
                      <td className="px-3 py-2.5 font-medium text-slate-800">
                        {row.name}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-slate-700">
                        {formatNumber(row.count)}
                      </td>
                      <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                        {formatMoney(row.total, false)}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-teal-600"
                              style={{ width: `${share}%` }}
                            />
                          </div>
                          <span className="tabular-nums text-xs text-slate-500">
                            {formatNumber(share)}٪
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Panel title="فهرست هزینه‌ها" bodyClassName="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو مرجع، عنوان، دریافت‌کننده..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
            />
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه دسته‌ها</option>
            {expenseCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as ExpenseStatus | "all")
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه وضعیت‌ها</option>
            {(Object.keys(expenseStatusLabels) as ExpenseStatus[]).map(
              (key) => (
                <option key={key} value={key}>
                  {expenseStatusLabels[key]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">مرجع</th>
                <th className="px-3 py-2.5 text-right font-medium">عنوان</th>
                <th className="px-3 py-2.5 text-right font-medium">دسته</th>
                <th className="px-3 py-2.5 text-right font-medium">محل</th>
                <th className="px-3 py-2.5 text-right font-medium">مبلغ</th>
                <th className="px-3 py-2.5 text-right font-medium">پرداخت</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((expense) => (
                <tr key={expense.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">
                      {expense.refNo}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatJalaliShort(expense.date)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">{expense.title}</td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getExpenseCategoryName(expense.categoryId)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {getLocationName(expense.locationId)}
                  </td>
                  <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                    {formatMoney(expense.amount, false)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {expensePaymentMethodLabels[expense.paymentMethod]}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={statusVariant[expense.paymentStatus]}>
                      {expenseStatusLabels[expense.paymentStatus]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => setSelected(expense)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
                    >
                      <Eye className="size-3.5" />
                      جزئیات
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-12 text-center text-slate-500"
                  >
                    با فیلتر فعلی هزینه‌ای یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          نمایش {formatNumber(filtered.length)} هزینه
          {locationId !== "all" &&
            ` · فیلتر محل: ${getLocationName(locationId)}`}
        </p>
      </Panel>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="جزئیات هزینه"
        className="max-w-lg"
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <Info label="شماره مرجع" value={selected.refNo} />
              <Info
                label="تاریخ"
                value={formatJalaliDateTime(selected.date)}
              />
              <Info label="عنوان" value={selected.title} />
              <Info
                label="دسته"
                value={getExpenseCategoryName(selected.categoryId)}
              />
              <Info
                label="محل"
                value={getLocationName(selected.locationId)}
              />
              <Info label="مبلغ" value={formatMoney(selected.amount)} />
              <Info
                label="روش پرداخت"
                value={expensePaymentMethodLabels[selected.paymentMethod]}
              />
              <Info
                label="وضعیت"
                value={expenseStatusLabels[selected.paymentStatus]}
              />
              <Info label="دریافت‌کننده" value={selected.paidTo ?? "—"} />
              <Info label="ثبت‌کننده" value={selected.createdBy} />
            </div>
            {selected.note && (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-slate-600">
                {selected.note}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-100 px-3 py-2">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 font-medium text-slate-800">{value}</p>
    </div>
  );
}
