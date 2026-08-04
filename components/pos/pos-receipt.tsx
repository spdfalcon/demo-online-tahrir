"use client";

import { getLocationName } from "@/lib/data/locations";
import type { LocationId } from "@/lib/types";
import { formatJalaliDateTime, formatMoney, formatNumber } from "@/lib/utils/format";

export interface ReceiptLine {
  name: string;
  quantity: number;
  unitPrice: number;
  lineDiscount: number;
}

export interface ReceiptData {
  invoiceNo: string;
  date: string;
  locationId: LocationId;
  cashier: string;
  customerName: string;
  lines: ReceiptLine[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paidCash: number;
  paidCard: number;
  paidCredit: number;
  change: number;
}

/** رسید ۸۰ میلی‌متری صندوق — با دکمه چاپ مرورگر واقعاً چاپ می‌شود */
export function PosReceipt({ data }: { data: ReceiptData }) {
  return (
    <div className="print-area receipt-print mx-auto w-full max-w-[320px] bg-white p-4 font-sans text-slate-900">
      <div className="text-center">
        <p className="text-base font-bold">آنلاین تحریر</p>
        <p className="text-[11px] text-slate-500">
          {getLocationName(data.locationId)}
        </p>
        <p className="text-[11px] text-slate-500">
          فروش حضوری — رسید مشتری
        </p>
      </div>

      <div className="my-3 border-y border-dashed border-slate-300 py-2 text-[11px] leading-6">
        <div className="flex justify-between">
          <span>فاکتور</span>
          <span className="font-mono">{data.invoiceNo}</span>
        </div>
        <div className="flex justify-between">
          <span>تاریخ</span>
          <span>{formatJalaliDateTime(data.date)}</span>
        </div>
        <div className="flex justify-between">
          <span>صندوقدار</span>
          <span>{data.cashier}</span>
        </div>
        <div className="flex justify-between">
          <span>مشتری</span>
          <span>{data.customerName}</span>
        </div>
      </div>

      <table className="w-full text-[11px]">
        <thead>
          <tr className="border-b border-slate-300 text-slate-500">
            <th className="py-1 text-right font-normal">شرح</th>
            <th className="py-1 text-center font-normal">تعداد</th>
            <th className="py-1 text-left font-normal">مبلغ</th>
          </tr>
        </thead>
        <tbody>
          {data.lines.map((line, index) => (
            <tr key={`${line.name}-${index}`} className="align-top">
              <td className="py-1 pl-1">{line.name}</td>
              <td className="py-1 text-center tabular-nums">
                {formatNumber(line.quantity)}
              </td>
              <td className="py-1 text-left tabular-nums">
                {formatMoney(
                  line.quantity * line.unitPrice - line.lineDiscount,
                  false,
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-3 space-y-1 border-t border-dashed border-slate-300 pt-2 text-[11px]">
        <Row label="جمع کل" value={formatMoney(data.subtotal, false)} />
        {data.discount > 0 && (
          <Row label="تخفیف" value={`−${formatMoney(data.discount, false)}`} />
        )}
        {data.tax > 0 && (
          <Row label="مالیات بر ارزش افزوده" value={formatMoney(data.tax, false)} />
        )}
        <div className="flex justify-between border-t border-slate-300 pt-1 text-sm font-bold">
          <span>قابل پرداخت</span>
          <span className="tabular-nums">{formatMoney(data.total, false)}</span>
        </div>
        {data.paidCash > 0 && (
          <Row label="نقد" value={formatMoney(data.paidCash, false)} />
        )}
        {data.paidCard > 0 && (
          <Row label="کارت‌خوان" value={formatMoney(data.paidCard, false)} />
        )}
        {data.paidCredit > 0 && (
          <Row label="نسیه / اعتباری" value={formatMoney(data.paidCredit, false)} />
        )}
        {data.change > 0 && (
          <Row label="باقی‌مانده مشتری" value={formatMoney(data.change, false)} />
        )}
      </div>

      <p className="mt-4 text-center text-[10px] leading-5 text-slate-500">
        مرجوعی کالای سالم تا ۷ روز با ارائه همین رسید
        <br />
        onlinetahrir.ir — ۰۲۱-۹۱۰۰۱۲۳۴
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-slate-600">
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
