export type Channel = "online" | "instore" | "wholesale";
export type LocationId =
  | "LOC-WH"
  | "LOC-ON"
  | "LOC-VN"
  | "LOC-EK"
  | "LOC-SH";

export type LocationType = "warehouse" | "online" | "store";

export interface Location {
  id: LocationId;
  name: string;
  type: LocationType;
  city: string;
}

export type DatePreset = "today" | "7d" | "month";
export type PaymentStatus = "paid" | "partial" | "credit" | "pending";

export type SaleDocKind = "final" | "draft" | "quotation";
/** مراحل عملیات سفارش آنلاین از ثبت تا تحویل */
export type ShipmentStatus =
  | "queued"
  | "preparing"
  | "picking"
  | "packed"
  | "shipped"
  | "delivered"
  | "returned";
export type ShipmentCarrier = "post" | "courier" | "branch_pickup";

export interface Sale {
  id: string;
  invoiceNo: string;
  date: string;
  customer: string;
  channel: Channel;
  locationId: LocationId;
  amount: number;
  cost: number;
  paymentStatus: PaymentStatus;
  shipmentStatus?: ShipmentStatus;
  itemCount?: number;
  note?: string;
}

export interface SaleDocument {
  id: string;
  invoiceNo: string;
  date: string;
  customer: string;
  channel: Channel;
  locationId: LocationId;
  amount: number;
  itemCount: number;
  kind: Exclude<SaleDocKind, "final">;
  expiresAt?: string;
  note?: string;
}

export interface SaleReturn {
  id: string;
  refNo: string;
  date: string;
  saleInvoiceNo: string;
  customer: string;
  channel: Channel;
  locationId: LocationId;
  amount: number;
  reason: string;
  status: "completed" | "pending" | "rejected";
  itemCount: number;
}

export interface Shipment {
  id: string;
  orderNo: string;
  saleInvoiceNo: string;
  date: string;
  customer: string;
  fulfillmentLocationId: LocationId;
  carrier: ShipmentCarrier;
  trackingCode?: string;
  status: ShipmentStatus;
  amount: number;
  city: string;
}

export interface Discount {
  id: string;
  code: string;
  name: string;
  type: "percent" | "amount";
  value: number;
  channel: Channel | "all";
  locationId: LocationId | "all";
  startsAt: string;
  endsAt: string;
  usageLimit: number;
  usedCount: number;
  status: "active" | "scheduled" | "expired";
}

export interface SaleImportRow {
  id: string;
  invoiceNo: string;
  customer: string;
  channel: string;
  location: string;
  amount: number;
  valid: boolean;
  error?: string;
}

export type PurchaseStatus = "received" | "pending" | "partial_return" | "cancelled";

export interface PurchaseLineItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: number;
}

export interface Purchase {
  id: string;
  refNo: string;
  date: string;
  supplier: string;
  supplierId: string;
  locationId: LocationId;
  amount: number;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  status: PurchaseStatus;
  itemCount: number;
  taxAmount: number;
  discountAmount: number;
  paymentMethod: "cash" | "transfer" | "cheque" | "credit";
  note?: string;
  items: PurchaseLineItem[];
}

export type PurchaseReturnStatus = "completed" | "pending" | "rejected";

export interface PurchaseReturn {
  id: string;
  refNo: string;
  date: string;
  purchaseId: string;
  purchaseRefNo: string;
  supplier: string;
  locationId: LocationId;
  amount: number;
  reason: string;
  status: PurchaseReturnStatus;
  itemCount: number;
}

export interface ProductStockAlert {
  id: string;
  name: string;
  sku: string;
  brand: string;
  locationId: LocationId;
  stock: number;
  minStock: number;
}

export interface ActivityLog {
  id: string;
  user: string;
  action: string;
  entity: string;
  locationId?: LocationId;
  channel?: Channel;
  at: string;
}

export interface OpenRegister {
  id: string;
  locationId: LocationId;
  cashier: string;
  openedAt: string;
  cashAmount: number;
}

export type PosSessionStatus = "open" | "closed";

export interface PosSession {
  id: string;
  locationId: LocationId;
  cashier: string;
  openedAt: string;
  closedAt?: string;
  status: PosSessionStatus;
  openingFloat: number;
  cashSales: number;
  cardSales: number;
  otherSales: number;
  cashInDrawer: number;
  invoiceCount: number;
  note?: string;
}

export type CustomerGroupId =
  | "retail"
  | "wholesale"
  | "school"
  | "org"
  | "online";

export type ContactStatus = "active" | "inactive";

export type PersonType = "individual" | "business";

export type PayTermType = "day" | "month";

export interface CustomerGroup {
  id: CustomerGroupId | string;
  name: string;
  description: string;
  /** درصد محاسبه / تخفیف پیش‌فرض */
  defaultDiscount: number;
  targetChannel: Channel;
  memberCount: number;
  color: string;
  /** گروه قیمت فروش (الگوی توربین) */
  sellingPriceGroup?: string;
}

export interface Customer {
  id: string;
  contactCode?: string;
  personType?: PersonType;
  prefix?: string;
  name: string;
  lastName?: string;
  businessName?: string;
  mobile: string;
  alternateMobile?: string;
  landline?: string;
  email?: string;
  taxCode?: string;
  groupId: CustomerGroupId;
  preferredChannel: Channel;
  registeredLocationId: LocationId;
  nearestLocationId: LocationId;
  city: string;
  province?: string;
  address?: string;
  addressLine2?: string;
  postalCode?: string;
  totalPurchase: number;
  balance: number;
  unpaidSalesTotal?: number;
  unpaidReturnTotal?: number;
  openingBalance?: number;
  advanceBalance?: number;
  creditLimit?: number;
  payTermType?: PayTermType;
  payTermPeriod?: number;
  assignedTo?: string;
  orderCount: number;
  status: ContactStatus;
  createdAt: string;
  birthDate?: string;
  source?: string;
  lifecycle?: string;
  notes?: string;
  /** تفکیک خرید per کانال (آنلاین + حضوری) */
  channelBreakdown?: Partial<Record<Channel, number>>;
}

export interface Supplier {
  id: string;
  contactCode?: string;
  companyName: string;
  contactName: string;
  mobile: string;
  phone?: string;
  email?: string;
  taxCode?: string;
  city: string;
  province?: string;
  address?: string;
  category: string;
  purchaseCount: number;
  totalPurchase: number;
  totalReturn?: number;
  balance: number;
  openingBalance?: number;
  advanceBalance?: number;
  payTermType?: PayTermType;
  payTermPeriod?: number;
  preferredLocationId: LocationId;
  assignedTo?: string;
  status: ContactStatus;
  createdAt: string;
  notes?: string;
}

export interface ImportPreviewRow {
  id: string;
  name: string;
  mobile: string;
  type: "customer" | "supplier";
  groupOrCategory: string;
  channelOrCity: string;
  location: string;
  valid: boolean;
  error?: string;
}

export type ProductStatus = "active" | "inactive";

export type ProductType = "single" | "variable";

export type BarcodeType = "CODE128" | "EAN13" | "QR";

export interface CatalogItem {
  id: string;
  name: string;
  description?: string;
  productCount?: number;
  status: ProductStatus;
}

export interface Category extends CatalogItem {
  parentId?: string | null;
}

export interface Brand extends CatalogItem {
  country?: string;
}

export interface Unit extends CatalogItem {
  shortName: string;
  allowDecimal: boolean;
}

export interface VariationTemplate {
  id: string;
  name: string;
  values: string[];
  status: ProductStatus;
}

export interface SellingPriceGroup {
  id: string;
  name: string;
  description: string;
  marginPercent: number;
  channel: Channel;
  status: ProductStatus;
}

export interface Warranty {
  id: string;
  name: string;
  durationMonths: number;
  description: string;
  status: ProductStatus;
}

export type StockByLocation = Record<LocationId, number>;

export interface Product {
  id: string;
  productCode?: string;
  name: string;
  sku: string;
  barcode: string;
  barcodeType?: BarcodeType;
  brandId: string;
  categoryId: string;
  subCategory?: string;
  unitId: string;
  productType?: ProductType;
  purchasePrice: number;
  sellPrice: number;
  consumerPrice?: number;
  wholesalePrice?: number;
  taxPercent: number;
  priceGroupId: string;
  warrantyId?: string;
  minStock: number;
  enableStockManagement?: boolean;
  notForSale?: boolean;
  onlineEnabled?: boolean;
  weight?: number;
  stock: StockByLocation;
  soldUnits?: number;
  transferredUnits?: number;
  adjustedUnits?: number;
  variationLabel?: string;
  onlineDescription?: string;
  description?: string;
  status: ProductStatus;
  imageTone: "teal" | "blue" | "amber" | "rose" | "slate";
}

export interface ProductImportRow {
  id: string;
  name: string;
  sku: string;
  brand: string;
  category: string;
  purchasePrice: number;
  sellPrice: number;
  valid: boolean;
  error?: string;
}

export interface OpeningStockImportRow {
  id: string;
  sku: string;
  name: string;
  location: string;
  quantity: number;
  valid: boolean;
  error?: string;
}

export type StockTransferStatus =
  | "pending"
  | "in_transit"
  | "received"
  | "cancelled";

export interface StockTransferLine {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: number;
}

export interface StockTransfer {
  id: string;
  refNo: string;
  date: string;
  fromLocationId: LocationId;
  toLocationId: LocationId;
  status: StockTransferStatus;
  itemCount: number;
  totalQuantity: number;
  approximateValue: number;
  createdBy: string;
  receivedBy?: string;
  shippedAt?: string;
  receivedAt?: string;
  note?: string;
  items: StockTransferLine[];
}

export type StockAdjustmentType = "increase" | "decrease";

export type StockAdjustmentReason =
  | "count_shortage"
  | "count_surplus"
  | "damage"
  | "lost"
  | "wrong_entry"
  | "other";

export type StockAdjustmentStatus = "pending" | "completed";

export interface StockAdjustmentLine {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: number;
}

export interface StockAdjustment {
  id: string;
  refNo: string;
  date: string;
  locationId: LocationId;
  type: StockAdjustmentType;
  reason: StockAdjustmentReason;
  status: StockAdjustmentStatus;
  itemCount: number;
  totalQuantity: number;
  approximateValue: number;
  createdBy: string;
  note?: string;
  items: StockAdjustmentLine[];
}

export type ExpensePaymentMethod = "cash" | "transfer" | "card" | "cheque";

export type ExpenseStatus = "paid" | "pending" | "cancelled";

export interface ExpenseCategory {
  id: string;
  name: string;
  description?: string;
  status: ProductStatus;
  color: string;
}

export interface Expense {
  id: string;
  refNo: string;
  date: string;
  categoryId: string;
  locationId: LocationId;
  title: string;
  amount: number;
  paymentMethod: ExpensePaymentMethod;
  paymentStatus: ExpenseStatus;
  paidTo?: string;
  createdBy: string;
  note?: string;
}

export type AccountType =
  | "cash"
  | "bank"
  | "gateway"
  | "petty"
  | "receivable"
  | "payable"
  | "equity"
  | "revenue"
  | "cogs"
  | "expense"
  | "asset"
  | "liability";

export type AccountStatus = "active" | "inactive";

export interface Account {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  locationId?: LocationId;
  balance: number;
  status: AccountStatus;
  note?: string;
}

export type AccountTxnDirection = "in" | "out";

export type AccountTxnSource =
  | "sale"
  | "purchase"
  | "expense"
  | "transfer"
  | "pos"
  | "other";

export interface AccountTransaction {
  id: string;
  date: string;
  accountId: string;
  locationId: LocationId;
  direction: AccountTxnDirection;
  amount: number;
  source: AccountTxnSource;
  reference: string;
  description: string;
  createdBy: string;
}

export interface BalanceSheetRow {
  id: string;
  section: "asset" | "liability" | "equity";
  label: string;
  amount: number;
  indent?: boolean;
}

export interface TrialBalanceRow {
  id: string;
  code: string;
  name: string;
  debit: number;
  credit: number;
}

export interface CashFlowRow {
  id: string;
  section: "operating" | "investing" | "financing";
  label: string;
  amount: number;
}

export type RoleId =
  | "admin"
  | "branch_manager"
  | "cashier"
  | "advanced_cashier"
  | "warehouse"
  | "online_support"
  | "site_staff"
  | "accountant"
  | "sales_agent"
  | "hr";

export type UserStatus = "active" | "inactive";

export type UserGender = "male" | "female" | "unspecified";

export interface RolePermissionGroup {
  id: string;
  label: string;
  permissions: { id: string; label: string }[];
}

export interface Role {
  id: RoleId | string;
  name: string;
  description: string;
  userCount: number;
  /** ماژول‌های سطح بالا (نمای خلاصه) */
  permissions: string[];
  /** دسترسی‌های جزئی شبیه توربین */
  permissionIds?: string[];
}

export interface AppUserBank {
  accountHolder?: string;
  accountNumber?: string;
  bankName?: string;
  bankCode?: string;
  branch?: string;
  taxPayerId?: string;
}

export interface AppUserHrm {
  department?: string;
  jobTitle?: string;
  primaryWorkLocationId?: LocationId | "all";
  baseSalary?: number;
  paymentCycle?: "month" | "week" | "day";
}

export interface AppUserActivity {
  id: string;
  at: string;
  action: string;
  channel?: Channel | "system";
  detail?: string;
}

export interface AppUser {
  id: string;
  prefix?: string;
  name: string;
  lastName?: string;
  username: string;
  email?: string;
  mobile?: string;
  altPhone?: string;
  familyPhone?: string;
  roleId: RoleId;
  defaultLocationId: LocationId;
  /** دسترسی به محل‌ها — مثل توربین */
  locationIds: LocationId[] | "all";
  accessChannels: Array<Channel | "all">;
  status: UserStatus;
  allowLogin: boolean;
  enableServiceStaffPin?: boolean;
  serviceStaffPin?: string;
  salesCommissionPercent: number;
  maxSalesDiscountPercent?: number;
  allowedContacts: "all" | "selected";
  gender?: UserGender;
  maritalStatus?: string;
  bloodGroup?: string;
  permanentAddress?: string;
  currentAddress?: string;
  bank?: AppUserBank;
  hrm?: AppUserHrm;
  activities?: AppUserActivity[];
  lastLoginAt: string;
  createdAt: string;
}

export interface SalesCommissionAgent {
  id: string;
  name: string;
  email?: string;
  mobile: string;
  address?: string;
  commissionPercent: number;
  monthSales: number;
  assignedCustomers: number;
  locationId: LocationId;
  channel: Channel;
  status: UserStatus;
}

export interface BusinessLocationDetail {
  id: LocationId;
  name: string;
  type: LocationType;
  city: string;
  address: string;
  phone: string;
  defaultWarehouseId: LocationId;
  isActive: boolean;
}

export interface InvoiceScheme {
  id: string;
  name: string;
  prefix: string;
  channel: Channel | "all";
  nextNumber: number;
  footer: string;
  showLogo: boolean;
  status: UserStatus;
}

export interface BarcodeSetting {
  id: string;
  name: string;
  format: "CODE128" | "EAN13" | "QR";
  widthMm: number;
  heightMm: number;
  showPrice: boolean;
  showName: boolean;
  status: UserStatus;
}

export interface PrinterSetting {
  id: string;
  name: string;
  locationId: LocationId;
  type: "thermal" | "laser" | "label";
  connection: "usb" | "network" | "bluetooth";
  paperWidth: string;
  status: UserStatus;
}

export interface TaxRate {
  id: string;
  name: string;
  rate: number;
  isDefault: boolean;
  appliesTo: "sale" | "purchase" | "both";
  status: UserStatus;
}

export type NotificationChannel = "sms" | "email" | "both";

export interface NotificationTemplate {
  id: string;
  name: string;
  channel: NotificationChannel;
  trigger: string;
  subject?: string;
  body: string;
  variables: string[];
  status: UserStatus;
}

export interface BusinessSettings {
  tradeName: string;
  legalName: string;
  slogan: string;
  currency: string;
  timezone: string;
  fiscalYearStart: string;
  onlinePolicy: string;
  supportPhone: string;
  supportEmail: string;
  taxId: string;
}

export type CrmLeadSource =
  | "website"
  | "instagram"
  | "walkin"
  | "agent"
  | "referral";

export type CrmLeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "won"
  | "lost";

export interface CrmLead {
  id: string;
  name: string;
  mobile: string;
  organization?: string;
  source: CrmLeadSource;
  status: CrmLeadStatus;
  channel: Channel;
  locationId: LocationId;
  owner: string;
  value: number;
  createdAt: string;
  note?: string;
}

export type CrmFollowUpType = "call" | "sms" | "email" | "visit";
export type CrmFollowUpStatus = "pending" | "done" | "overdue";

export interface CrmFollowUp {
  id: string;
  leadId?: string;
  customerName: string;
  type: CrmFollowUpType;
  status: CrmFollowUpStatus;
  dueAt: string;
  owner: string;
  locationId: LocationId;
  channel: Channel;
  note: string;
}

export type CrmCampaignStatus = "draft" | "running" | "ended";

export interface CrmCampaign {
  id: string;
  name: string;
  channel: Channel | "all";
  status: CrmCampaignStatus;
  startsAt: string;
  endsAt: string;
  audience: number;
  sentCount: number;
  conversionCount: number;
  budget: number;
  description: string;
}

export type CrmTicketStatus = "open" | "pending" | "resolved" | "closed";
export type CrmTicketPriority = "low" | "medium" | "high";

export interface CrmTicket {
  id: string;
  subject: string;
  customerName: string;
  orderNo?: string;
  channel: Channel;
  locationId: LocationId;
  status: CrmTicketStatus;
  priority: CrmTicketPriority;
  assignee: string;
  createdAt: string;
  updatedAt: string;
  category: string;
}

export type EmployeeStatus = "active" | "inactive" | "on_leave";

export type EmployeeDepartment =
  | "sales"
  | "warehouse"
  | "support"
  | "finance"
  | "management";

export interface Employee {
  id: string;
  code: string;
  name: string;
  mobile: string;
  department: EmployeeDepartment;
  jobTitle: string;
  locationId: LocationId;
  hireDate: string;
  baseSalary: number;
  status: EmployeeStatus;
}

export type AttendanceStatus = "present" | "absent" | "late" | "leave";

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  locationId: LocationId;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: AttendanceStatus;
}

export type LeaveType = "annual" | "sick" | "unpaid" | "other";
export type LeaveStatus = "pending" | "approved" | "rejected";

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  locationId: LocationId;
  type: LeaveType;
  status: LeaveStatus;
  startsAt: string;
  endsAt: string;
  days: number;
  reason: string;
}

export interface PayrollRow {
  id: string;
  employeeId: string;
  employeeName: string;
  locationId: LocationId;
  period: string;
  baseSalary: number;
  bonus: number;
  deductions: number;
  netPay: number;
  status: "draft" | "paid";
}

export type EssentialsTodoPriority = "low" | "medium" | "high";
export type EssentialsTodoStatus = "open" | "done";

export interface EssentialsTodo {
  id: string;
  title: string;
  description?: string;
  dueAt: string;
  priority: EssentialsTodoPriority;
  status: EssentialsTodoStatus;
  assignee: string;
  locationId?: LocationId;
  reminder?: boolean;
}

export type EssentialsDocKind = "note" | "document";

export interface EssentialsDocument {
  id: string;
  title: string;
  kind: EssentialsDocKind;
  author: string;
  locationId?: LocationId;
  updatedAt: string;
  tags: string[];
  body: string;
}

export type EssentialsMessageStatus = "unread" | "read";

export interface EssentialsMessage {
  id: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  at: string;
  status: EssentialsMessageStatus;
  locationId?: LocationId;
}

export type InventoryCountStatus =
  | "draft"
  | "counting"
  | "review"
  | "approved"
  | "cancelled";

export interface InventoryCountLine {
  productId: string;
  productName: string;
  sku: string;
  systemQty: number;
  countedQty: number;
  unitCost: number;
}

export interface InventoryCount {
  id: string;
  refNo: string;
  locationId: LocationId;
  status: InventoryCountStatus;
  startedAt: string;
  completedAt?: string;
  createdBy: string;
  reviewedBy?: string;
  note?: string;
  itemCount: number;
  varianceCount: number;
  lines: InventoryCountLine[];
}
