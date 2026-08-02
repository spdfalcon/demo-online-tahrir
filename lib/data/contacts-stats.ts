import { customers } from "@/lib/data/customers";
import { customerGroups } from "@/lib/data/customer-groups";
import { suppliers } from "@/lib/data/suppliers";
import type { Channel, CustomerGroupId, LocationId } from "@/lib/types";

export function getCustomersFiltered(options: {
  locationId: LocationId | "all";
  channel: Channel | "all";
  groupId?: CustomerGroupId | "all";
  query?: string;
  status?: "all" | "active" | "inactive";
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
    if (options.groupId && options.groupId !== "all" && customer.groupId !== options.groupId) {
      return false;
    }
    if (options.status && options.status !== "all" && customer.status !== options.status) {
      return false;
    }
    if (!q) return true;
    return (
      customer.name.toLowerCase().includes(q) ||
      customer.mobile.includes(q) ||
      customer.city.includes(q)
    );
  });
}

export function getSuppliersFiltered(options: {
  locationId: LocationId | "all";
  query?: string;
  status?: "all" | "active" | "inactive";
  city?: string;
}) {
  const q = options.query?.trim().toLowerCase() ?? "";
  return suppliers.filter((supplier) => {
    if (
      options.locationId !== "all" &&
      supplier.preferredLocationId !== options.locationId
    ) {
      return false;
    }
    if (options.status && options.status !== "all" && supplier.status !== options.status) {
      return false;
    }
    if (options.city && options.city !== "all" && supplier.city !== options.city) {
      return false;
    }
    if (!q) return true;
    return (
      supplier.companyName.toLowerCase().includes(q) ||
      supplier.contactName.toLowerCase().includes(q) ||
      supplier.mobile.includes(q) ||
      supplier.category.includes(q)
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
