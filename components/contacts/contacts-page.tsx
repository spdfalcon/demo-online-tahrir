"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  Eye,
  FileSpreadsheet,
  FileText,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Upload,
  UserCheck,
  UserRound,
  UserX,
  Users,
  Wallet,
} from "lucide-react";
import { OpsTabs } from "@/components/analytics/ops-tabs";
import { Badge } from "@/components/ui/badge";
import { ChannelBadge } from "@/components/ui/channel-badge";
import { Modal } from "@/components/ui/modal";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { channelLabels } from "@/lib/data/channels";
import { getCustomerGroupName, customerGroups } from "@/lib/data/customer-groups";
import {
  contactAssignees,
  customers as initialCustomers,
  getCustomersFiltered,
  getSuppliersFiltered,
  suppliers as initialSuppliers,
} from "@/lib/data/contacts-stats";
import { getLocationName, locations } from "@/lib/data/locations";
import type {
  Channel,
  ContactStatus,
  Customer,
  CustomerGroupId,
  Supplier,
} from "@/lib/types";
import { useWorkspace } from "@/lib/workspace/context";
import {
  formatJalaliDateTime,
  formatJalaliShort,
  formatMoney,
  formatNumber,
  toPersianDigits,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
type ContactType = "customer" | "supplier";
type CustomerFormTab = "basic" | "address" | "financial" | "more";
type SupplierFormTab = "basic" | "financial" | "more";
type ViewTab = "info" | "channels";

const customerFormTabs: Array<{ id: CustomerFormTab; label: string }> = [
  { id: "basic", label: "اطلاعات پایه" },
  { id: "address", label: "آدرس" },
  { id: "financial", label: "مالی و اعتبار" },
  { id: "more", label: "بیشتر" },
];

const supplierFormTabs: Array<{ id: SupplierFormTab; label: string }> = [
  { id: "basic", label: "اطلاعات پایه" },
  { id: "financial", label: "مالی" },
  { id: "more", label: "بیشتر" },
];

const field =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

function formatMobile(mobile: string) {
  return toPersianDigits(mobile);
}

function customerDisplayName(customer: Customer) {
  if (customer.personType === "business" && customer.businessName) {
    return customer.businessName;
  }
  return [customer.prefix, customer.name, customer.lastName]
    .filter(Boolean)
    .join(" ");
}

export function ContactsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { locationId, channel } = useWorkspace();

  const type: ContactType =
    searchParams.get("type") === "supplier" ? "supplier" : "customer";

  const [customerRows, setCustomerRows] = useState(initialCustomers);
  const [supplierRows, setSupplierRows] = useState(initialSuppliers);

  const [query, setQuery] = useState("");
  const [groupId, setGroupId] = useState<CustomerGroupId | "all">("all");
  const [status, setStatus] = useState<ContactStatus | "all">("all");
  const [city, setCity] = useState("all");
  const [assignedTo, setAssignedTo] = useState<string | "all">("all");
  const [hasBalance, setHasBalance] = useState<"all" | "yes" | "no">("all");
  const [toast, setToast] = useState<string | null>(null);

  const [mode, setMode] = useState<"closed" | "create" | "edit" | "view">(
    "closed",
  );
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null,
  );
  const [customerFormTab, setCustomerFormTab] =
    useState<CustomerFormTab>("basic");
  const [supplierFormTab, setSupplierFormTab] =
    useState<SupplierFormTab>("basic");
  const [viewTab, setViewTab] = useState<ViewTab>("info");
  const [confirmDelete, setConfirmDelete] = useState<
    Customer | Supplier | null
  >(null);

  const setType = (next: ContactType) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("type", next);
    router.replace(`${pathname}?${params.toString()}`);
    setQuery("");
    setAssignedTo("all");
    setHasBalance("all");
  };

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  };

  const filteredCustomers = useMemo(
    () =>
      getCustomersFiltered({
        locationId,
        channel,
        groupId,
        query,
        status,
        assignedTo,
        hasBalance,
      }).filter((c) => customerRows.some((row) => row.id === c.id)),
    [
      customerRows,
      locationId,
      channel,
      groupId,
      query,
      status,
      assignedTo,
      hasBalance,
    ],
  );

  const supplierCities = useMemo(
    () => Array.from(new Set(supplierRows.map((item) => item.city))),
    [supplierRows],
  );

  const filteredSuppliers = useMemo(
    () =>
      getSuppliersFiltered({
        locationId,
        query,
        status,
        city,
        assignedTo,
        hasBalance,
      }).filter((s) => supplierRows.some((row) => row.id === s.id)),
    [supplierRows, locationId, query, status, city, assignedTo, hasBalance],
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
    const instore = filteredCustomers.filter(
      (item) => item.preferredChannel === "instore",
    ).length;
    return {
      count: filteredCustomers.length,
      totalPurchase,
      receivable,
      online,
      instore,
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

  const openCreate = () => {
    setSelectedCustomer(null);
    setSelectedSupplier(null);
    setCustomerFormTab("basic");
    setSupplierFormTab("basic");
    setMode("create");
  };

  const openEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setCustomerFormTab("basic");
    setMode("edit");
  };

  const openEditSupplier = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setSupplierFormTab("basic");
    setMode("edit");
  };

  const openViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setViewTab("info");
    setMode("view");
  };

  const openViewSupplier = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setViewTab("info");
    setMode("view");
  };

  const closeModal = () => {
    setMode("closed");
    setSelectedCustomer(null);
    setSelectedSupplier(null);
  };

  const toggleCustomerStatus = (customer: Customer) => {
    setCustomerRows((prev) =>
      prev.map((row) =>
        row.id === customer.id
          ? {
              ...row,
              status: row.status === "active" ? "inactive" : "active",
            }
          : row,
      ),
    );
    showToast(
      customer.status === "active"
        ? "مشتری غیرفعال شد (دمو)"
        : "مشتری فعال شد (دمو)",
    );
  };

  const toggleSupplierStatus = (supplier: Supplier) => {
    setSupplierRows((prev) =>
      prev.map((row) =>
        row.id === supplier.id
          ? {
              ...row,
              status: row.status === "active" ? "inactive" : "active",
            }
          : row,
      ),
    );
    showToast(
      supplier.status === "active"
        ? "تأمین‌کننده غیرفعال شد (دمو)"
        : "تأمین‌کننده فعال شد (دمو)",
    );
  };

  const removeContact = () => {
    if (!confirmDelete) return;
    if ("groupId" in confirmDelete) {
      setCustomerRows((prev) =>
        prev.filter((row) => row.id !== confirmDelete.id),
      );
    } else {
      setSupplierRows((prev) =>
        prev.filter((row) => row.id !== confirmDelete.id),
      );
    }
    setConfirmDelete(null);
    showToast("مخاطب حذف شد (دمو)");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={type === "customer" ? "مشتریان" : "تأمین‌کنندگان"}
        description="مدیریت مخاطبین — مشتری آنلاین، حضوری، عمده و تأمین‌کنندگان"
        actions={
          <div className="flex flex-wrap gap-2">
            <HeaderButton
              variant="secondary"
              onClick={() => showToast("خروجی CSV آماده شد (دمو)")}
            >
              <FileText className="ml-1.5 size-4" />
              CSV
            </HeaderButton>
            <HeaderButton
              variant="secondary"
              onClick={() => showToast("خروجی Excel آماده شد (دمو)")}
            >
              <FileSpreadsheet className="ml-1.5 size-4" />
              Excel
            </HeaderButton>
            <HeaderButton href="/contacts/import" variant="secondary">
              <Upload className="ml-1.5 size-4" />
              وارد کردن
            </HeaderButton>
            <HeaderButton href="/customer-group" variant="secondary">
              گروه‌های مشتریان
            </HeaderButton>
            <HeaderButton onClick={openCreate}>
              <Plus className="ml-1.5 size-4" />
              {type === "customer" ? "افزودن مشتری" : "افزودن تأمین‌کننده"}
            </HeaderButton>
          </div>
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
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="تعداد مشتریان"
              value={formatNumber(customerStats.count)}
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
              icon={Wallet}
              accent="amber"
            />
            <StatCard
              title="کانال آنلاین"
              value={formatNumber(customerStats.online)}
              icon={Users}
              accent="slate"
            />
            <StatCard
              title="کانال حضوری"
              value={formatNumber(customerStats.instore)}
              icon={Building2}
              accent="slate"
            />
          </div>

          <Panel title="فهرست مشتریان" bodyClassName="space-y-4">
            <FilterBar
              query={query}
              onQuery={setQuery}
              queryPlaceholder="جستجو نام، کد، موبایل، ایمیل..."
              extra={
                <>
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
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="all">همه مسئول‌ها</option>
                    {contactAssignees.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={hasBalance}
                    onChange={(e) =>
                      setHasBalance(e.target.value as "all" | "yes" | "no")
                    }
                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="all">مانده: همه</option>
                    <option value="yes">دارای مانده</option>
                    <option value="no">بدون مانده</option>
                  </select>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as ContactStatus | "all")
                    }
                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="all">همه وضعیت‌ها</option>
                    <option value="active">فعال</option>
                    <option value="inactive">غیرفعال</option>
                  </select>
                </>
              }
            />

            <div className="overflow-x-auto rounded-lg border border-slate-100">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 text-right font-medium">
                      کد مشتری
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">نام</th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      نام کسب‌وکار
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">موبایل</th>
                    <th className="px-3 py-2.5 text-right font-medium">ایمیل</th>
                    <th className="px-3 py-2.5 text-right font-medium">گروه</th>
                    <th className="px-3 py-2.5 text-right font-medium">کانال</th>
                    <th className="px-3 py-2.5 text-right font-medium">شعبه</th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      مجموع خرید
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      مانده / نسیه
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      تخصیص
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                    <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5 font-mono text-xs text-slate-500">
                        {customer.contactCode}
                      </td>
                      <td className="px-3 py-2.5 font-medium">
                        <Link
                          href={`/contacts/${customer.id}`}
                          className="text-slate-800 hover:text-teal-700 hover:underline"
                        >
                          {customerDisplayName(customer)}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {customer.businessName ?? "—"}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-slate-700">
                        {formatMobile(customer.mobile)}
                      </td>
                      <td className="px-3 py-2.5 text-slate-500">
                        {customer.email ?? "—"}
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
                        {getLocationName(customer.registeredLocationId)}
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
                      <td className="max-w-28 truncate px-3 py-2.5 text-xs text-slate-600">
                        {customer.assignedTo ?? "—"}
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
                        <ActionButtons
                          onView={() => openViewCustomer(customer)}
                          onEdit={() => openEditCustomer(customer)}
                          onToggle={() => toggleCustomerStatus(customer)}
                          onDelete={() => setConfirmDelete(customer)}
                          isActive={customer.status === "active"}
                        />
                      </td>
                    </tr>
                  ))}
                  {filteredCustomers.length === 0 && (
                    <EmptyRow colSpan={13} />
                  )}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500">
              نمایش {formatNumber(filteredCustomers.length)} از{" "}
              {formatNumber(customerRows.length)} مشتری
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
              title="مجموع خرید"
              value={formatMoney(supplierStats.totalPurchase)}
              icon={ShoppingBag}
              accent="blue"
            />
            <StatCard
              title="مانده بستانکار"
              value={formatMoney(supplierStats.payable)}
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
            <FilterBar
              query={query}
              onQuery={setQuery}
              queryPlaceholder="جستجو شرکت، کد، تماس..."
              extra={
                <>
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
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="all">همه مسئول‌ها</option>
                    {contactAssignees.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={hasBalance}
                    onChange={(e) =>
                      setHasBalance(e.target.value as "all" | "yes" | "no")
                    }
                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="all">مانده: همه</option>
                    <option value="yes">دارای مانده</option>
                    <option value="no">بدون مانده</option>
                  </select>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as ContactStatus | "all")
                    }
                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="all">همه وضعیت‌ها</option>
                    <option value="active">فعال</option>
                    <option value="inactive">غیرفعال</option>
                  </select>
                </>
              }
            />

            <div className="overflow-x-auto rounded-lg border border-slate-100">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 text-right font-medium">کد</th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      نام کسب‌وکار
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">تماس</th>
                    <th className="px-3 py-2.5 text-right font-medium">موبایل</th>
                    <th className="px-3 py-2.5 text-right font-medium">ایمیل</th>
                    <th className="px-3 py-2.5 text-right font-medium">شهر</th>
                    <th className="px-3 py-2.5 text-right font-medium">دسته</th>
                    <th className="px-3 py-2.5 text-right font-medium">محل</th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      مجموع خرید
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">مانده</th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      تخصیص
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                    <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSuppliers.map((supplier) => (
                    <tr key={supplier.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5 font-mono text-xs text-slate-500">
                        {supplier.contactCode}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-800">
                        {supplier.companyName}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {supplier.contactName}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-slate-700">
                        {formatMobile(supplier.mobile)}
                      </td>
                      <td className="px-3 py-2.5 text-slate-500">
                        {supplier.email ?? "—"}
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
                      <td className="max-w-28 truncate px-3 py-2.5 text-xs text-slate-600">
                        {supplier.assignedTo ?? "—"}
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
                        <ActionButtons
                          onView={() => openViewSupplier(supplier)}
                          onEdit={() => openEditSupplier(supplier)}
                          onToggle={() => toggleSupplierStatus(supplier)}
                          onDelete={() => setConfirmDelete(supplier)}
                          isActive={supplier.status === "active"}
                        />
                      </td>
                    </tr>
                  ))}
                  {filteredSuppliers.length === 0 && (
                    <EmptyRow colSpan={13} />
                  )}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500">
              نمایش {formatNumber(filteredSuppliers.length)} از{" "}
              {formatNumber(supplierRows.length)} تأمین‌کننده
            </p>
          </Panel>
        </>
      )}

      {/* Customer create/edit */}
      <Modal
        open={
          (mode === "create" && type === "customer") ||
          (mode === "edit" && !!selectedCustomer)
        }
        onClose={closeModal}
        title={
          mode === "edit"
            ? `ویرایش مشتری · ${selectedCustomer ? customerDisplayName(selectedCustomer) : ""}`
            : "افزودن مشتری"
        }
        className="max-h-[90vh] max-w-3xl overflow-hidden"
      >
        <div className="flex max-h-[calc(90vh-4rem)] flex-col gap-3">
          <OpsTabs
            tabs={customerFormTabs}
            value={customerFormTab}
            onChange={setCustomerFormTab}
          />
          <form
            className="min-h-0 flex-1 space-y-3 overflow-y-auto pe-1"
            onSubmit={(e) => {
              e.preventDefault();
              showToast(
                mode === "edit"
                  ? "مشتری به‌روز شد (دمو)"
                  : "مشتری جدید ثبت شد (دمو)",
              );
              closeModal();
            }}
          >
            {customerFormTab === "basic" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">
                    نوع مخاطب
                  </span>
                  <select
                    className={field}
                    defaultValue={selectedCustomer?.personType ?? "individual"}
                  >
                    <option value="individual">شخص حقیقی</option>
                    <option value="business">شخص حقوقی (کسب‌وکار)</option>
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    کد مشتری
                  </span>
                  <input
                    className={field}
                    defaultValue={selectedCustomer?.contactCode ?? ""}
                    placeholder="خالی = تولید خودکار"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">گروه</span>
                  <select
                    className={field}
                    defaultValue={selectedCustomer?.groupId ?? "retail"}
                  >
                    {customerGroups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">نام *</span>
                  <input
                    className={field}
                    defaultValue={selectedCustomer?.name ?? ""}
                    required
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    نام خانوادگی
                  </span>
                  <input
                    className={field}
                    defaultValue={selectedCustomer?.lastName ?? ""}
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">
                    نام کسب‌وکار
                  </span>
                  <input
                    className={field}
                    defaultValue={selectedCustomer?.businessName ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    موبایل *
                  </span>
                  <input
                    className={field}
                    defaultValue={selectedCustomer?.mobile ?? ""}
                    required
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">ایمیل</span>
                  <input
                    type="email"
                    className={field}
                    defaultValue={selectedCustomer?.email ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">کانال</span>
                  <select
                    className={field}
                    defaultValue={
                      selectedCustomer?.preferredChannel ?? "instore"
                    }
                  >
                    {(Object.keys(channelLabels) as Channel[]).map((c) => (
                      <option key={c} value={c}>
                        {channelLabels[c]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">شعبه</span>
                  <select
                    className={field}
                    defaultValue={
                      selectedCustomer?.registeredLocationId ?? "LOC-VN"
                    }
                  >
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
            {customerFormTab === "address" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">آدرس</span>
                  <textarea
                    className={cn(field, "h-20 py-2")}
                    defaultValue={selectedCustomer?.address ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">شهر</span>
                  <input
                    className={field}
                    defaultValue={selectedCustomer?.city ?? "تهران"}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">استان</span>
                  <input
                    className={field}
                    defaultValue={selectedCustomer?.province ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    کد پستی
                  </span>
                  <input
                    className={field}
                    defaultValue={selectedCustomer?.postalCode ?? ""}
                  />
                </label>
              </div>
            )}
            {customerFormTab === "financial" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    کد مالیاتی
                  </span>
                  <input
                    className={field}
                    defaultValue={selectedCustomer?.taxCode ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    محدودیت اعتبار
                  </span>
                  <input
                    type="number"
                    className={field}
                    defaultValue={selectedCustomer?.creditLimit ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    موجودی اولیه
                  </span>
                  <input
                    type="number"
                    className={field}
                    defaultValue={selectedCustomer?.openingBalance ?? 0}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    شرایط پرداخت
                  </span>
                  <select
                    className={field}
                    defaultValue={selectedCustomer?.payTermType ?? "month"}
                  >
                    <option value="month">ماه</option>
                    <option value="day">روز</option>
                  </select>
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">
                    تخصیص به
                  </span>
                  <select
                    className={field}
                    defaultValue={selectedCustomer?.assignedTo ?? contactAssignees[0]}
                  >
                    {contactAssignees.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
            {customerFormTab === "more" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">منبع</span>
                  <input
                    className={field}
                    defaultValue={selectedCustomer?.source ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    چرخه عمر
                  </span>
                  <input
                    className={field}
                    defaultValue={selectedCustomer?.lifecycle ?? ""}
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">
                    یادداشت
                  </span>
                  <textarea
                    className={cn(field, "h-20 py-2")}
                    defaultValue={selectedCustomer?.notes ?? ""}
                  />
                </label>
              </div>
            )}
            <FormFooter onCancel={closeModal} />
          </form>
        </div>
      </Modal>

      {/* Supplier create/edit - similar structure abbreviated in same pattern */}
      <Modal
        open={
          (mode === "create" && type === "supplier") ||
          (mode === "edit" && !!selectedSupplier)
        }
        onClose={closeModal}
        title={
          mode === "edit"
            ? `ویرایش تأمین‌کننده · ${selectedSupplier?.companyName ?? ""}`
            : "افزودن تأمین‌کننده"
        }
        className="max-h-[90vh] max-w-3xl overflow-hidden"
      >
        <div className="flex max-h-[calc(90vh-4rem)] flex-col gap-3">
          <OpsTabs
            tabs={supplierFormTabs}
            value={supplierFormTab}
            onChange={setSupplierFormTab}
          />
          <form
            className="min-h-0 flex-1 space-y-3 overflow-y-auto pe-1"
            onSubmit={(e) => {
              e.preventDefault();
              showToast(
                mode === "edit"
                  ? "تأمین‌کننده به‌روز شد (دمو)"
                  : "تأمین‌کننده جدید ثبت شد (دمو)",
              );
              closeModal();
            }}
          >
            {supplierFormTab === "basic" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">کد</span>
                  <input
                    className={field}
                    defaultValue={selectedSupplier?.contactCode ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">دسته</span>
                  <input
                    className={field}
                    defaultValue={selectedSupplier?.category ?? ""}
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">
                    نام شرکت *
                  </span>
                  <input
                    className={field}
                    defaultValue={selectedSupplier?.companyName ?? ""}
                    required
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">مسئول</span>
                  <input
                    className={field}
                    defaultValue={selectedSupplier?.contactName ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    موبایل *
                  </span>
                  <input
                    className={field}
                    defaultValue={selectedSupplier?.mobile ?? ""}
                    required
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">ایمیل</span>
                  <input
                    className={field}
                    defaultValue={selectedSupplier?.email ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">شهر</span>
                  <input
                    className={field}
                    defaultValue={selectedSupplier?.city ?? "تهران"}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">محل</span>
                  <select
                    className={field}
                    defaultValue={
                      selectedSupplier?.preferredLocationId ?? "LOC-WH"
                    }
                  >
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
            {supplierFormTab === "financial" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    کد مالیاتی
                  </span>
                  <input
                    className={field}
                    defaultValue={selectedSupplier?.taxCode ?? ""}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    موجودی اولیه
                  </span>
                  <input
                    type="number"
                    className={field}
                    defaultValue={selectedSupplier?.openingBalance ?? 0}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs text-slate-600">
                    شرایط پرداخت
                  </span>
                  <select
                    className={field}
                    defaultValue={selectedSupplier?.payTermType ?? "month"}
                  >
                    <option value="month">ماه</option>
                    <option value="day">روز</option>
                  </select>
                </label>
              </div>
            )}
            {supplierFormTab === "more" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">آدرس</span>
                  <textarea
                    className={cn(field, "h-20 py-2")}
                    defaultValue={selectedSupplier?.address ?? ""}
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">
                    تخصیص به
                  </span>
                  <select
                    className={field}
                    defaultValue={selectedSupplier?.assignedTo ?? contactAssignees[0]}
                  >
                    {contactAssignees.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block text-xs text-slate-600">
                    یادداشت
                  </span>
                  <textarea
                    className={cn(field, "h-20 py-2")}
                    defaultValue={selectedSupplier?.notes ?? ""}
                  />
                </label>
              </div>
            )}
            <FormFooter onCancel={closeModal} />
          </form>
        </div>
      </Modal>

      {/* View modal */}
      <Modal
        open={mode === "view"}
        onClose={closeModal}
        title={
          selectedCustomer
            ? `مشاهده مشتری · ${customerDisplayName(selectedCustomer)}`
            : selectedSupplier
              ? `مشاهده تأمین‌کننده · ${selectedSupplier.companyName}`
              : "مشاهده مخاطب"
        }
        className="max-h-[90vh] max-w-3xl overflow-hidden"
      >
        {(selectedCustomer || selectedSupplier) && (
          <div className="flex max-h-[calc(90vh-4rem)] flex-col gap-3">
            {selectedCustomer && (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      selectedCustomer.status === "active" ? "success" : "muted"
                    }
                  >
                    {selectedCustomer.status === "active" ? "فعال" : "غیرفعال"}
                  </Badge>
                  <ChannelBadge channel={selectedCustomer.preferredChannel} />
                  <Badge variant="muted">
                    {getCustomerGroupName(selectedCustomer.groupId)}
                  </Badge>
                  <div className="mr-auto">
                    <HeaderButton
                      variant="secondary"
                      onClick={() => openEditCustomer(selectedCustomer)}
                    >
                      <Pencil className="ml-1.5 size-3.5" />
                      ویرایش
                    </HeaderButton>
                  </div>
                </div>
                <OpsTabs
                  tabs={[
                    { id: "info" as const, label: "اطلاعات" },
                    { id: "channels" as const, label: "تفکیک کانال" },
                  ]}
                  value={viewTab}
                  onChange={setViewTab}
                />
                <div className="min-h-0 flex-1 overflow-y-auto pe-1">
                  {viewTab === "info" ? (
                    <dl className="grid gap-3 sm:grid-cols-2 text-sm">
                      <ViewField
                        label="کد مشتری"
                        value={selectedCustomer.contactCode ?? "—"}
                      />
                      <ViewField
                        label="موبایل"
                        value={formatMobile(selectedCustomer.mobile)}
                      />
                      <ViewField
                        label="ایمیل"
                        value={selectedCustomer.email ?? "—"}
                      />
                      <ViewField
                        label="کد مالیاتی"
                        value={selectedCustomer.taxCode ?? "—"}
                      />
                      <ViewField
                        label="شعبه ثبت"
                        value={getLocationName(
                          selectedCustomer.registeredLocationId,
                        )}
                      />
                      <ViewField
                        label="تخصیص"
                        value={selectedCustomer.assignedTo ?? "—"}
                      />
                      <ViewField
                        label="مجموع خرید"
                        value={formatMoney(selectedCustomer.totalPurchase)}
                      />
                      <ViewField
                        label="مانده"
                        value={formatMoney(selectedCustomer.balance)}
                      />
                      <ViewField
                        label="فروش پرداخت‌نشده"
                        value={formatMoney(
                          selectedCustomer.unpaidSalesTotal ?? 0,
                        )}
                      />
                      <ViewField
                        label="تاریخ ایجاد"
                        value={formatJalaliDateTime(selectedCustomer.createdAt)}
                      />
                      <ViewField
                        label="آدرس"
                        value={selectedCustomer.address ?? "—"}
                        className="sm:col-span-2"
                      />
                    </dl>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs text-slate-500">
                        خرید تجمعی per کانال (آنلاین + حضوری + عمده)
                      </p>
                      {(
                        Object.entries(
                          selectedCustomer.channelBreakdown ?? {},
                        ) as Array<[Channel, number]>
                      )
                        .filter(([, amount]) => amount > 0)
                        .map(([ch, amount]) => (
                          <div
                            key={ch}
                            className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                          >
                            <ChannelBadge channel={ch} />
                            <span className="font-medium tabular-nums text-slate-800">
                              {formatMoney(amount, false)}
                            </span>
                          </div>
                        ))}
                      <Link
                        href="/sells"
                        className="inline-block pt-2 text-xs font-medium text-teal-700 hover:underline"
                      >
                        مشاهده فروش‌های مرتبط
                      </Link>
                    </div>
                  )}
                </div>
              </>
            )}
            {selectedSupplier && !selectedCustomer && (
              <div className="space-y-3 text-sm">
                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant={
                      selectedSupplier.status === "active" ? "success" : "muted"
                    }
                  >
                    {selectedSupplier.status === "active" ? "فعال" : "غیرفعال"}
                  </Badge>
                  <HeaderButton
                    variant="secondary"
                    onClick={() => openEditSupplier(selectedSupplier)}
                  >
                    <Pencil className="ml-1.5 size-3.5" />
                    ویرایش
                  </HeaderButton>
                </div>
                <dl className="grid gap-3 sm:grid-cols-2">
                  <ViewField
                    label="کد"
                    value={selectedSupplier.contactCode ?? "—"}
                  />
                  <ViewField label="مسئول" value={selectedSupplier.contactName} />
                  <ViewField
                    label="موبایل"
                    value={formatMobile(selectedSupplier.mobile)}
                  />
                  <ViewField
                    label="ایمیل"
                    value={selectedSupplier.email ?? "—"}
                  />
                  <ViewField
                    label="مجموع خرید"
                    value={formatMoney(selectedSupplier.totalPurchase)}
                  />
                  <ViewField
                    label="مانده"
                    value={formatMoney(selectedSupplier.balance)}
                  />
                  <ViewField
                    label="مرجوعی خرید"
                    value={formatMoney(selectedSupplier.totalReturn ?? 0)}
                  />
                  <ViewField
                    label="تخصیص"
                    value={selectedSupplier.assignedTo ?? "—"}
                  />
                  <ViewField
                    label="تاریخ ایجاد"
                    value={formatJalaliShort(selectedSupplier.createdAt)}
                  />
                </dl>
                <Link
                  href="/purchases"
                  className="inline-block text-xs font-medium text-teal-700 hover:underline"
                >
                  مشاهده خریدهای مرتبط
                </Link>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="حذف مخاطب"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              آیا از حذف این مخاطب مطمئن هستید؟
            </p>
            <div className="flex justify-end gap-2">
              <HeaderButton
                variant="secondary"
                onClick={() => setConfirmDelete(null)}
              >
                انصراف
              </HeaderButton>
              <button
                type="button"
                onClick={removeContact}
                className="inline-flex h-9 items-center rounded-lg bg-rose-600 px-3 text-sm font-medium text-white hover:bg-rose-700"
              >
                حذف
              </button>
            </div>
          </div>
        )}
      </Modal>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function FilterBar({
  query,
  onQuery,
  queryPlaceholder,
  extra,
}: {
  query: string;
  onQuery: (v: string) => void;
  queryPlaceholder: string;
  extra: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <label className="relative min-w-56 flex-1">
        <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={queryPlaceholder}
          className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm outline-none focus:border-teal-600"
        />
      </label>
      {extra}
    </div>
  );
}

function ActionButtons({
  onView,
  onEdit,
  onToggle,
  onDelete,
  isActive,
}: {
  onView: () => void;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
  isActive: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      <IconBtn title="مشاهده" onClick={onView} icon={Eye} />
      <IconBtn title="ویرایش" onClick={onEdit} icon={Pencil} />
      <IconBtn
        title={isActive ? "غیرفعال‌سازی" : "فعال‌سازی"}
        onClick={onToggle}
        icon={isActive ? UserX : UserCheck}
      />
      <IconBtn
        title="حذف"
        onClick={onDelete}
        icon={Trash2}
        className="hover:bg-rose-50 hover:text-rose-700"
      />
    </div>
  );
}

function IconBtn({
  title,
  onClick,
  icon: Icon,
  className,
}: {
  title: string;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-teal-700",
        className,
      )}
    >
      <Icon className="size-4" />
    </button>
  );
}

function FormFooter({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="sticky bottom-0 flex justify-end gap-2 border-t border-slate-100 bg-white pt-3">
      <HeaderButton variant="secondary" type="button" onClick={onCancel}>
        انصراف
      </HeaderButton>
      <HeaderButton type="submit">ذخیره</HeaderButton>
    </div>
  );
}

function ViewField({
  label,
  value,
  className,
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-lg bg-slate-50 px-3 py-2", className)}>
      <dt className="text-[11px] text-slate-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-slate-800">{value}</dd>
    </div>
  );
}

function EmptyRow({ colSpan }: { colSpan: number }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-12 text-center text-slate-500">
        با فیلتر فعلی موردی یافت نشد.
      </td>
    </tr>
  );
}
