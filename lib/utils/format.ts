const moneyFormatter = new Intl.NumberFormat("fa-IR");
const numberFormatter = new Intl.NumberFormat("fa-IR");

const jalaliDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

const jalaliShort = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const jalaliDateTime = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatMoney(value: number, withCurrency = true) {
  const formatted = moneyFormatter.format(Math.round(value));
  return withCurrency ? `${formatted} تومان` : formatted;
}

export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

export function formatPercent(value: number, digits = 1) {
  const sign = value > 0 ? "＋" : value < 0 ? "−" : "";
  return `${sign}${numberFormatter.format(Math.abs(Number(value.toFixed(digits))))}٪`;
}

export function formatJalali(date: string | Date) {
  return jalaliDate.format(typeof date === "string" ? new Date(date) : date);
}

export function formatJalaliShort(date: string | Date) {
  return jalaliShort.format(typeof date === "string" ? new Date(date) : date);
}

export function formatJalaliDateTime(date: string | Date) {
  return jalaliDateTime.format(typeof date === "string" ? new Date(date) : date);
}

export function toPersianDigits(value: string | number) {
  return String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}
