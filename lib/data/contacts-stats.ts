import { customers as rawCustomers } from "@/lib/data/customers";
import { customerGroups } from "@/lib/data/customer-groups";
import { suppliers as rawSuppliers } from "@/lib/data/suppliers";
import type {
  Channel,
  Customer,
  CustomerGroupId,
  LocationId,
  Supplier,
} from "@/lib/types";

export const contactAssignees = [
  "سارا نوری",
  "پویا اکبری",
  "آرمان جلالی",
  "الهام فرهادی",
  "نرگس احمدی",
] as const;

function contactCode(id: string, prefix: "CU" | "SU") {
  const num = id.replace(/\D/g, "") || "0";
  return `${prefix}${num.padStart(4, "0")}`;
}

export function normalizeCustomer(customer: Customer): Customer {
  const onlineShare =
    customer.preferredChannel === "online"
      ? Math.round(customer.totalPurchase * 0.85)
      : customer.preferredChannel === "instore"
        ? 0
        : Math.round(customer.totalPurchase * 0.35);
  const instoreShare =
    customer.preferredChannel === "instore"
      ? Math.round(customer.totalPurchase * 0.9)
      : customer.preferredChannel === "online"
        ? Math.round(customer.totalPurchase * 0.1)
        : Math.round(customer.totalPurchase * 0.25);
  const wholesaleShare = Math.max(
    0,
    customer.totalPurchase - onlineShare - instoreShare,
  );

  return {
    ...customer,
    contactCode: customer.contactCode ?? contactCode(customer.id, "CU"),
    personType:
      customer.personType ??
      (customer.businessName || /مدرسه|دانشگاه|دفتر|فروشگاه|شرکت/.test(customer.name)
        ? "business"
        : "individual"),
    unpaidSalesTotal: customer.unpaidSalesTotal ?? customer.balance,
    unpaidReturnTotal: customer.unpaidReturnTotal ?? 0,
    openingBalance: customer.openingBalance ?? 0,
    advanceBalance: customer.advanceBalance ?? 0,
    assignedTo:
      customer.assignedTo ??
      contactAssignees[
        Number(customer.id.replace(/\D/g, "")) % contactAssignees.length
      ],
    channelBreakdown:
      customer.channelBreakdown ??
      ({
        online: onlineShare || undefined,
        instore: instoreShare || undefined,
        wholesale: wholesaleShare || undefined,
      } as Partial<Record<Channel, number>>),
  };
}

export function normalizeSupplier(supplier: Supplier): Supplier {
  return {
    ...supplier,
    contactCode: supplier.contactCode ?? contactCode(supplier.id, "SU"),
    totalReturn: supplier.totalReturn ?? 0,
    openingBalance: supplier.openingBalance ?? 0,
    advanceBalance: supplier.advanceBalance ?? 0,
    assignedTo:
      supplier.assignedTo ??
      contactAssignees[
        Number(supplier.id.replace(/\D/g, "")) % contactAssignees.length
      ],
  };
}

export const customers = rawCustomers.map(normalizeCustomer);
export const suppliers = rawSuppliers.map(normalizeSupplier);

export function getCustomersFiltered(options: {
  locationId: LocationId | "all";
  channel: Channel | "all";
  groupId?: CustomerGroupId | "all";
  query?: string;
  status?: "all" | "active" | "inactive";
  assignedTo?: string | "all";
  hasBalance?: "all" | "yes" | "no";
}) {
  const q = options.query?.trim().toLowerCase() ?? "";
  return customers.filter((customer) => {
    if (
      options.locationId !== "all" &&
      customer.registeredLocationId !== options.locationId &&
      customer.nearestLocationId !== options.locationId
    ) {
      return false;
    }
    if (options.channel !== "all" && customer.preferredChannel !== options.channel) {
      return false;
    }
    if (
      options.groupId &&
      options.groupId !== "all" &&
      customer.groupId !== options.groupId
    ) {
      return false;
    }
    if (
      options.status &&
      options.status !== "all" &&
      customer.status !== options.status
    ) {
      return false;
    }
    if (
      options.assignedTo &&
      options.assignedTo !== "all" &&
      customer.assignedTo !== options.assignedTo
    ) {
      return false;
    }
    if (options.hasBalance === "yes" && customer.balance <= 0) return false;
    if (options.hasBalance === "no" && customer.balance > 0) return false;
    if (!q) return true;
    return (
      customer.name.toLowerCase().includes(q) ||
      customer.mobile.includes(q) ||
      customer.city.includes(q) ||
      (customer.email?.toLowerCase().includes(q) ?? false) ||
      (customer.contactCode?.toLowerCase().includes(q) ?? false) ||
      (customer.businessName?.toLowerCase().includes(q) ?? false)
    );
  });
}

export function getSuppliersFiltered(options: {
  locationId: LocationId | "all";
  query?: string;
  status?: "all" | "active" | "inactive";
  city?: string;
  assignedTo?: string | "all";
  hasBalance?: "all" | "yes" | "no";
}) {
  const q = options.query?.trim().toLowerCase() ?? "";
  return suppliers.filter((supplier) => {
    if (
      options.locationId !== "all" &&
      supplier.preferredLocationId !== options.locationId
    ) {
      return false;
    }
    if (
      options.status &&
      options.status !== "all" &&
      supplier.status !== options.status
    ) {
      return false;
    }
    if (options.city && options.city !== "all" && supplier.city !== options.city) {
      return false;
    }
    if (
      options.assignedTo &&
      options.assignedTo !== "all" &&
      supplier.assignedTo !== options.assignedTo
    ) {
      return false;
    }
    if (options.hasBalance === "yes" && supplier.balance <= 0) return false;
    if (options.hasBalance === "no" && supplier.balance > 0) return false;
    if (!q) return true;
    return (
      supplier.companyName.toLowerCase().includes(q) ||
      supplier.contactName.toLowerCase().includes(q) ||
      supplier.mobile.includes(q) ||
      supplier.category.includes(q) ||
      (supplier.contactCode?.toLowerCase().includes(q) ?? false) ||
      (supplier.email?.toLowerCase().includes(q) ?? false)
    );
  });
}

export function getCustomerGroupsWithCounts() {
  return customerGroups.map((group) => ({
    ...group,
    memberCount: customers.filter((customer) => customer.groupId === group.id)
      .length,
    totalPurchase: customers
      .filter((customer) => customer.groupId === group.id)
      .reduce((sum, customer) => sum + customer.totalPurchase, 0),
    receivable: customers
      .filter((customer) => customer.groupId === group.id)
      .reduce((sum, customer) => sum + customer.balance, 0),
  }));
}
