"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Eye, Plus, Search, Upload } from "lucide-react";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { getCustomerGroupName } from "@/lib/data/customer-groups";
import {
  getCustomersFiltered,
  getSuppliersFiltered,
} from "@/lib/data/contacts-stats";
import { getLocationName } from "@/lib/data/locations";
import { customerGroups } from "@/lib/data/customer-groups";
import { suppliers } from "@/lib/data/suppliers";
import type { Customer, CustomerGroupId, Supplier } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliShort,
  formatMoney,
  formatNumber,
  toPersianDigits,
} from "@/lib/utils/format";
import {
  Building2,
  Users,
  Wallet,
  ShoppingBag,
} from "lucide-react";

type ContactType = "customer" | "supplier";

function formatMobile(mobile: string) {
  return toPersianDigits(mobile);
}

export function ContactsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { locationId, channel } = useWorkspace();

  const type: ContactType =
    searchParams.get("type") === "supplier" ? "supplier" : "customer";

  const [query, setQuery] = useState("");
  const [groupId, setGroupId] = useState<CustomerGroupId | "all">("all");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [city, setCity] = useState("all");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null,
  );

  const setType = (next: ContactType) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("type", next);
    router.replace(`${pathname}?${params.toString()}`);
  };

  const filteredCustomers = useMemo(
    () =>
      getCustomersFiltered({
        locationId,
        channel,
        groupId,
        query,
        status,
      }),
    [locationId, channel, groupId, query, status],
  );

  const supplierCities = useMemo(
    () => Array.from(new Set(suppliers.map((item) => item.city))),
    [],
  );

  const filteredSuppliers = useMemo(
    () =>
      getSuppliersFiltered({
        locationId,
        query,
        status,
        city,
      }),
    [locationId, query, status, city],
  );

  const customerStats = useMemo(() => {
    const totalPurchase = filteredCustomers.reduce(
      (sum, item) => sum + item.totalPurchase,
      0,
    );
    const receivable = filteredCustomers.reduce(
      (sum, item) => sum + item.balance,
      0,
    );
    const online = filteredCustomers.filter(
      (item) => item.preferredChannel === "online",
    ).length;
    return {
      count: filteredCustomers.length,
      totalPurchase,
      receivable,
      online,
    };
  }, [filteredCustomers]);

  const supplierStats = useMemo(() => {
    const totalPurchase = filteredSuppliers.reduce(
      (sum, item) => sum + item.totalPurchase,
      0,
    );
    const payable = filteredSuppliers.reduce(
      (sum, item) => sum + item.balance,
      0,
    );
    return {
      count: filteredSuppliers.length,
      totalPurchase,
      payable,
      active: filteredSuppliers.filter((item) => item.status === "active")
        .length,
    };
  }, [filteredSuppliers]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="مخاطبین"
        description="مدیریت مشتریان و تأمین‌کنندگان با تفکیک کانال و شعبه"
        actions={
          <>
            <HeaderButton href="/contacts/import" variant="secondary">
              <Upload className="ml-1.5 size-4" />
              وارد کردن
            </HeaderButton>
            <HeaderButton href="/customer-group" variant="secondary">
              گروه‌های مشتریان
            </HeaderButton>
            <HeaderButton>
              <Plus className="ml-1.5 size-4" />
              {type === "customer" ? "افزودن مشتری" : "افزودن تأمین‌کننده"}
            </HeaderButton>
          </>
        }
      />

      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
        <button
          type="button"
          onClick={() => setType("customer")}
          className={
            type === "customer"
              ? "rounded-md bg-teal-700 px-3 py-1.5 text-sm font-medium text-white"
              : "rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          }
        >
          مشتریان
        </button>
        <button
          type="button"
          onClick={() => setType("supplier")}
          className={
            type === "supplier"
              ? "rounded-md bg-teal-700 px-3 py-1.5 text-sm font-medium text-white"
              : "rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          }
        >
          تأمین‌کنندگان
        </button>
      </div>

      {type === "customer" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="تعداد مشتریان"
              value={formatNumber(customerStats.count)}
              hint="بر اساس فیلتر فعلی"
              icon={Users}
              accent="teal"
            />
            <StatCard
              title="مجموع خرید"
              value={formatMoney(customerStats.totalPurchase)}
              icon={ShoppingBag}
              accent="blue"
            />
            <StatCard
              title="مانده بدهکار"
              value={formatMoney(customerStats.receivable)}
              hint="نسیه مشتریان"
              icon={Wallet}
              accent="amber"
            />
            <StatCard
              title="ترجیح آنلاین"
              value={formatNumber(customerStats.online)}
              hint="کانال اصلی فروشگاه آنلاین"
              icon={Building2}
              accent="slate"
            />
          </div>

          <Panel title="فهرست مشتریان" bodyClassName="space-y-4">
            <div className="flex flex-wrap gap-2">
              <label className="relative min-w-56 flex-1">
                <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="جستجو نام، موبایل یا شهر..."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
                />
              </label>
              <select
                value={groupId}
                onChange={(e) =>
                  setGroupId(e.target.value as CustomerGroupId | "all")
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="all">همه گروه‌ها</option>
                {customerGroups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "all" | "active" | "inactive")
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="all">همه وضعیت‌ها</option>
                <option value="active">فعال</option>
                <option value="inactive">غیرفعال</option>
              </select>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-100">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 text-right font-medium">نام</th>
                    <th className="px-3 py-2.5 text-right font-medium">موبایل</th>
                    <th className="px-3 py-2.5 text-right font-medium">گروه</th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      کانال اصلی
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      شعبه ثبت / نزدیک
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      مجموع خرید
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">مانده</th>
                    <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                    <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5">
                        <div className="font-medium text-slate-800">
                          {customer.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {customer.city} · {formatNumber(customer.orderCount)}{" "}
                          سفارش
                        </div>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-slate-700">
                        {formatMobile(customer.mobile)}
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge variant="muted">
                          {getCustomerGroupName(customer.groupId)}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5">
                        <ChannelBadge channel={customer.preferredChannel} />
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        <div>
                          {getLocationName(customer.registeredLocationId)}
                        </div>
                        <div className="text-xs text-slate-400">
                          نزدیک: {getLocationName(customer.nearestLocationId)}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                        {formatMoney(customer.totalPurchase, false)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {customer.balance > 0 ? (
                          <span className="font-medium text-amber-700">
                            {formatMoney(customer.balance, false)}
                          </span>
                        ) : (
                          <span className="text-slate-500">۰</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge
                          variant={
                            customer.status === "active" ? "success" : "muted"
                          }
                        >
                          {customer.status === "active" ? "فعال" : "غیرفعال"}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(customer)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
                        >
                          <Eye className="size-3.5" />
                          جزئیات
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredCustomers.length === 0 && (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-3 py-12 text-center text-slate-500"
                      >
                        با فیلتر فعلی مشتری‌ای یافت نشد.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500">
              نمایش {formatNumber(filteredCustomers.length)} مشتری
            </p>
          </Panel>
        </>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="تعداد تأمین‌کنندگان"
              value={formatNumber(supplierStats.count)}
              icon={Building2}
              accent="teal"
            />
            <StatCard
              title="مجموع خرید از تأمین‌کننده"
              value={formatMoney(supplierStats.totalPurchase)}
              icon={ShoppingBag}
              accent="blue"
            />
            <StatCard
              title="مانده بستانکار"
              value={formatMoney(supplierStats.payable)}
              hint="بدهی به تأمین‌کنندگان"
              icon={Wallet}
              accent="amber"
            />
            <StatCard
              title="فعال"
              value={formatNumber(supplierStats.active)}
              icon={Users}
              accent="slate"
            />
          </div>

          <Panel title="فهرست تأمین‌کنندگان" bodyClassName="space-y-4">
            <div className="flex flex-wrap gap-2">
              <label className="relative min-w-56 flex-1">
                <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="جستجو شرکت، تماس یا دسته..."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
                />
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="all">همه شهرها</option>
                {supplierCities.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "all" | "active" | "inactive")
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="all">همه وضعیت‌ها</option>
                <option value="active">فعال</option>
                <option value="inactive">غیرفعال</option>
              </select>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-100">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 text-right font-medium">شرکت</th>
                    <th className="px-3 py-2.5 text-right font-medium">تماس</th>
                    <th className="px-3 py-2.5 text-right font-medium">شهر</th>
                    <th className="px-3 py-2.5 text-right font-medium">دسته</th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      محل ترجیحی
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      تعداد خرید
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      مجموع خرید
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">مانده</th>
                    <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                    <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSuppliers.map((supplier) => (
                    <tr key={supplier.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5">
                        <div className="font-medium text-slate-800">
                          {supplier.companyName}
                        </div>
                        <div className="text-xs text-slate-500">
                          {supplier.contactName}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-slate-700">
                        <div>{formatMobile(supplier.mobile)}</div>
                        {supplier.phone && (
                          <div className="text-xs text-slate-400">
                            {toPersianDigits(supplier.phone)}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {supplier.city}
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge variant="muted">{supplier.category}</Badge>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {getLocationName(supplier.preferredLocationId)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-slate-700">
                        {formatNumber(supplier.purchaseCount)}
                      </td>
                      <td className="px-3 py-2.5 font-medium tabular-nums text-slate-800">
                        {formatMoney(supplier.totalPurchase, false)}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {supplier.balance > 0 ? (
                          <span className="font-medium text-rose-700">
                            {formatMoney(supplier.balance, false)}
                          </span>
                        ) : (
                          <span className="text-slate-500">۰</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge
                          variant={
                            supplier.status === "active" ? "success" : "muted"
                          }
                        >
                          {supplier.status === "active" ? "فعال" : "غیرفعال"}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedSupplier(supplier)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
                        >
                          <Eye className="size-3.5" />
                          جزئیات
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredSuppliers.length === 0 && (
                    <tr>
                      <td
                        colSpan={10}
                        className="px-3 py-12 text-center text-slate-500"
                      >
                        با فیلتر فعلی تأمین‌کننده‌ای یافت نشد.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500">
              نمایش {formatNumber(filteredSuppliers.length)} تأمین‌کننده
            </p>
          </Panel>
        </>
      )}

      <Modal
        open={!!selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        title="جزئیات مشتری"
      >
        {selectedCustomer && (
          <div className="space-y-3 text-sm">
            <DetailRow label="نام" value={selectedCustomer.name} />
            <DetailRow
              label="موبایل"
              value={formatMobile(selectedCustomer.mobile)}
            />
            <DetailRow
              label="گروه"
              value={getCustomerGroupName(selectedCustomer.groupId)}
            />
            <DetailRow
              label="کانال ترجیحی"
              value={
                <ChannelBadge channel={selectedCustomer.preferredChannel} />
              }
            />
            <DetailRow
              label="شعبه ثبت"
              value={getLocationName(selectedCustomer.registeredLocationId)}
            />
            <DetailRow
              label="شعبه نزدیک"
              value={getLocationName(selectedCustomer.nearestLocationId)}
            />
            <DetailRow
              label="مجموع خرید"
              value={formatMoney(selectedCustomer.totalPurchase)}
            />
            <DetailRow
              label="مانده"
              value={formatMoney(selectedCustomer.balance)}
            />
            <DetailRow
              label="تاریخ عضویت"
              value={formatJalaliShort(selectedCustomer.createdAt)}
            />
            {selectedCustomer.notes && (
              <DetailRow label="یادداشت" value={selectedCustomer.notes} />
            )}
            <div className="pt-2">
              <Link
                href="/sells"
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                مشاهده فروش‌های مرتبط
              </Link>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={!!selectedSupplier}
        onClose={() => setSelectedSupplier(null)}
        title="جزئیات تأمین‌کننده"
      >
        {selectedSupplier && (
          <div className="space-y-3 text-sm">
            <DetailRow label="شرکت" value={selectedSupplier.companyName} />
            <DetailRow label="مسئول" value={selectedSupplier.contactName} />
            <DetailRow
              label="موبایل"
              value={formatMobile(selectedSupplier.mobile)}
            />
            <DetailRow label="شهر" value={selectedSupplier.city} />
            <DetailRow label="دسته" value={selectedSupplier.category} />
            <DetailRow
              label="محل ترجیحی تحویل"
              value={getLocationName(selectedSupplier.preferredLocationId)}
            />
            <DetailRow
              label="تعداد خرید"
              value={formatNumber(selectedSupplier.purchaseCount)}
            />
            <DetailRow
              label="مجموع خرید"
              value={formatMoney(selectedSupplier.totalPurchase)}
            />
            <DetailRow
              label="مانده"
              value={formatMoney(selectedSupplier.balance)}
            />
            {selectedSupplier.notes && (
              <DetailRow label="یادداشت" value={selectedSupplier.notes} />
            )}
            <div className="pt-2">
              <Link
                href="/purchases"
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                مشاهده خریدهای مرتبط
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2 last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className="text-left font-medium text-slate-800">{value}</span>
    </div>
  );
}
