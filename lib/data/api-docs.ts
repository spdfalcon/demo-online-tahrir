export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH";

export type ApiEndpoint = {
  id: string;
  method: HttpMethod;
  path: string;
  summary: string;
  description: string;
  group: "products" | "stock" | "orders" | "auth";
  query?: Array<{ name: string; type: string; required?: boolean; note: string }>;
  requestExample?: string;
  responseExample: string;
};

export const apiBaseUrl = "https://api.onlinetahrir.ir/v1";

export const apiKeyMasked = "ot_live_••••••••••••••••••••3f9a";

export const apiKeyFullDemo = "ot_live_demo_8c2f91ab3e7d4b0f3f9a";

export const apiDocsIntro = {
  title: "وب‌سرویس یکپارچه‌سازی آنلاین تحریر",
  subtitle:
    "API استاتیک نمونه برای اتصال فروشگاه سایت، اپ موبایل یا سیستم‌های واسط به موجودی و سفارش‌ها",
  authNote:
    "همه درخواست‌ها باید هدر Authorization: Bearer <API_KEY> داشته باشند. نرخ درخواست نمونه: ۶۰ req/min.",
  version: "v1.2.0",
};

export const apiEndpoints: ApiEndpoint[] = [
  {
    id: "auth-me",
    method: "GET",
    path: "/auth/me",
    summary: "اطلاعات کلید و دسترسی",
    description: "بررسی اعتبار کلید API و محدوده دسترسی کانال/محل",
    group: "auth",
    responseExample: `{
  "ok": true,
  "merchant": "آنلاین تحریر",
  "scopes": ["products:read", "stock:read", "orders:write"],
  "locations": ["LOC-WH", "LOC-ON", "LOC-VN", "LOC-EK", "LOC-SH"]
}`,
  },
  {
    id: "products-list",
    method: "GET",
    path: "/products",
    summary: "لیست کالاها",
    description: "دریافت کاتالوگ کالاهای فعال برای نمایش در سایت",
    group: "products",
    query: [
      { name: "page", type: "number", note: "پیش‌فرض ۱" },
      { name: "limit", type: "number", note: "حداکثر ۱۰۰" },
      { name: "updated_since", type: "ISO date", note: "فقط تغییرات اخیر" },
      { name: "sku", type: "string", note: "فیلتر دقیق SKU" },
    ],
    responseExample: `{
  "data": [
    {
      "id": "prd1",
      "sku": "PEN-PSK-BLU-07",
      "barcode": "6262001001001",
      "name": "خودکار آبی پارسیکار ۰.۷",
      "sell_price": 32000,
      "tax_percent": 9,
      "status": "active"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 48 }
}`,
  },
  {
    id: "products-get",
    method: "GET",
    path: "/products/{sku}",
    summary: "جزئیات یک کالا",
    description: "جزئیات کالا شامل قیمت، برند و توضیح آنلاین",
    group: "products",
    responseExample: `{
  "id": "prd1",
  "sku": "PEN-PSK-BLU-07",
  "name": "خودکار آبی پارسیکار ۰.۷",
  "brand": "پارسیکار",
  "category": "نوشت‌افزار",
  "sell_price": 32000,
  "purchase_price": 18000,
  "online_description": "روان‌نویس محبوب برای مدرسه و اداره",
  "images": []
}`,
  },
  {
    id: "stock-list",
    method: "GET",
    path: "/stock",
    summary: "موجودی لحظه‌ای",
    description: "موجودی کالا به‌تفکیک محل (انبار مرکزی، آنلاین، شعب)",
    group: "stock",
    query: [
      { name: "sku", type: "string", required: true, note: "کد کالا" },
      {
        name: "location_id",
        type: "string",
        note: "مثلاً LOC-ON — در صورت خالی بودن همه محل‌ها",
      },
    ],
    responseExample: `{
  "sku": "PEN-PSK-BLU-07",
  "stocks": [
    { "location_id": "LOC-WH", "qty": 420 },
    { "location_id": "LOC-ON", "qty": 95 },
    { "location_id": "LOC-VN", "qty": 18 }
  ],
  "sellable_online": 95
}`,
  },
  {
    id: "stock-reserve",
    method: "POST",
    path: "/stock/reserve",
    summary: "رزرو موجودی سفارش",
    description: "رزرو موقت موجودی قبل از پرداخت سفارش آنلاین",
    group: "stock",
    requestExample: `{
  "order_ref": "WEB-88421",
  "location_id": "LOC-ON",
  "items": [
    { "sku": "PEN-PSK-BLU-07", "qty": 2 },
    { "sku": "NB-100-WIRE", "qty": 1 }
  ],
  "ttl_minutes": 20
}`,
    responseExample: `{
  "reservation_id": "rsv_9f2a1c",
  "expires_at": "2026-08-02T11:40:00+03:30",
  "status": "held"
}`,
  },
  {
    id: "orders-create",
    method: "POST",
    path: "/orders",
    summary: "ایجاد سفارش آنلاین",
    description: "ثبت سفارش از سایت و صف آماده‌سازی در پنل",
    group: "orders",
    requestExample: `{
  "external_id": "WEB-88421",
  "customer": {
    "name": "سارا محمدی",
    "mobile": "09121234567",
    "city": "تهران"
  },
  "channel": "online",
  "fulfillment_location_id": "LOC-ON",
  "items": [
    { "sku": "PEN-PSK-BLU-07", "qty": 2, "unit_price": 32000 },
    { "sku": "NB-100-WIRE", "qty": 1, "unit_price": 89000 }
  ],
  "shipping": {
    "method": "courier",
    "address": "تهران، ونک، ..."
  },
  "payment_status": "paid"
}`,
    responseExample: `{
  "id": "ord_1142",
  "invoice_no": "ON-1405-18422",
  "status": "queued",
  "amount": 153000,
  "created_at": "2026-08-02T11:20:00+03:30"
}`,
  },
  {
    id: "orders-get",
    method: "GET",
    path: "/orders/{id}",
    summary: "وضعیت سفارش",
    description: "پیگیری وضعیت آماده‌سازی، ارسال و کد رهگیری",
    group: "orders",
    responseExample: `{
  "id": "ord_1142",
  "invoice_no": "ON-1405-18422",
  "status": "shipped",
  "shipment": {
    "carrier": "courier",
    "tracking_code": "TRK938221"
  },
  "amount": 153000
}`,
  },
  {
    id: "orders-webhook",
    method: "POST",
    path: "/webhooks/orders",
    summary: "رویداد سفارش (نمونه)",
    description: "رویدادهایی که پنل به URL وب‌هوک شما ارسال می‌کند",
    group: "orders",
    requestExample: `{
  "event": "order.shipped",
  "order_id": "ord_1142",
  "invoice_no": "ON-1405-18422",
  "tracking_code": "TRK938221",
  "occurred_at": "2026-08-02T15:10:00+03:30"
}`,
    responseExample: `{
  "received": true
}`,
  },
];

export const apiGroups = [
  { id: "auth" as const, label: "احراز هویت" },
  { id: "products" as const, label: "کالاها (products)" },
  { id: "stock" as const, label: "موجودی (stock)" },
  { id: "orders" as const, label: "سفارش‌ها (orders)" },
];
