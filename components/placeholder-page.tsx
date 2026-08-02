import { findNavTitle } from "@/lib/constants/nav";
import { Panel } from "@/components/ui/panel";

export function PlaceholderPage({ pathname }: { pathname: string }) {
  const title = findNavTitle(pathname);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">
          این بخش برای تکمیل فازهای بعدی آماده شده و از منوی اصلی در دسترس است.
        </p>
      </div>
      <Panel title={title} description="فهرست عملیاتی">
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-16 text-center">
          <p className="text-sm font-medium text-slate-700">
            هنوز داده‌ای برای این صفحه بارگذاری نشده است.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            مسیر فعلی: <span className="font-mono">{pathname}</span>
          </p>
        </div>
      </Panel>
    </div>
  );
}
