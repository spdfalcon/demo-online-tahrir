"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Plug,
  BookOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, HeaderButton } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import {
  apiBaseUrl,
  apiDocsIntro,
  apiEndpoints,
  apiGroups,
  apiKeyFullDemo,
  apiKeyMasked,
  type ApiEndpoint,
  type HttpMethod,
} from "@/lib/data/api-docs";
import { formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const methodVariant: Record<HttpMethod, "success" | "info" | "warning" | "danger"> =
  {
    GET: "info",
    POST: "success",
    PUT: "warning",
    PATCH: "warning",
  };

export function ApiDocsPage() {
  const [group, setGroup] = useState<"all" | ApiEndpoint["group"]>("all");
  const [selectedId, setSelectedId] = useState(apiEndpoints[0]?.id ?? "");
  const [showKey, setShowKey] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      group === "all"
        ? apiEndpoints
        : apiEndpoints.filter((item) => item.group === group),
    [group],
  );

  const selected =
    filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null;

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setToast(`${label} کپی شد`);
    } catch {
      setToast("کپی در این محیط در دسترس نیست");
    }
    window.setTimeout(() => setToast(null), 1800);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="مستندات وب‌سرویس"
        description={apiDocsIntro.subtitle}
        actions={
          <HeaderButton
            variant="secondary"
            onClick={() =>
              copyText(
                `${apiBaseUrl}/products`,
                "آدرس نمونه",
              )
            }
          >
            <BookOpen className="ml-1.5 size-4" />
            کپی Base URL
          </HeaderButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          title="نسخه API"
          value={apiDocsIntro.version}
          icon={Plug}
          accent="teal"
        />
        <StatCard
          title="Endpointها"
          value={formatNumber(apiEndpoints.length)}
          icon={BookOpen}
          accent="blue"
        />
        <StatCard
          title="Base URL"
          value="api/v1"
          hint={apiBaseUrl}
          icon={KeyRound}
          accent="slate"
        />
      </div>

      <Panel title="معرفی یکپارچه‌سازی سایت">
        <div className="space-y-3 text-sm leading-7 text-slate-700">
          <p>
            این مستندات نمونه (Swagger-like) برای اتصال فروشگاه آنلاین یا سیستم
            واسط به پنل آنلاین تحریر است. داده‌ها و پاسخ‌ها نمایشی‌اند و فراخوانی
            واقعی انجام نمی‌شود.
          </p>
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-slate-600">
            {apiDocsIntro.authNote}
          </p>
          <div className="grid gap-2 md:grid-cols-3">
            <InfoCard label="Base URL" value={apiBaseUrl} />
            <InfoCard label="فرمت" value="application/json" />
            <InfoCard label="منطقه زمانی" value="Asia/Tehran" />
          </div>
        </div>
      </Panel>

      <Panel title="کلید API نمونه">
        <div className="flex flex-wrap items-center gap-2">
          <code className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-800">
            {showKey ? apiKeyFullDemo : apiKeyMasked}
          </code>
          <button
            type="button"
            onClick={() => setShowKey((value) => !value)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 hover:bg-slate-50"
          >
            {showKey ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
            {showKey ? "مخفی" : "نمایش"}
          </button>
          <button
            type="button"
            onClick={() => copyText(apiKeyFullDemo, "کلید API")}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 hover:bg-slate-50"
          >
            <Copy className="size-4" />
            کپی
          </button>
        </div>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs leading-6 text-slate-100">
{`curl -X GET "${apiBaseUrl}/products" \\
  -H "Authorization: Bearer ${showKey ? apiKeyFullDemo : "ot_live_***"}" \\
  -H "Accept: application/json"`}
        </pre>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
        <Panel title="Endpoints" bodyClassName="space-y-3 p-3">
          <select
            value={group}
            onChange={(e) => {
              const next = e.target.value as typeof group;
              setGroup(next);
              const first =
                next === "all"
                  ? apiEndpoints[0]
                  : apiEndpoints.find((item) => item.group === next);
              if (first) setSelectedId(first.id);
            }}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">همه گروه‌ها</option>
            {apiGroups.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>

          <div className="space-y-1">
            {filtered.map((endpoint) => (
              <button
                key={endpoint.id}
                type="button"
                onClick={() => setSelectedId(endpoint.id)}
                className={cn(
                  "flex w-full items-start gap-2 rounded-lg px-2 py-2 text-right text-sm transition",
                  selected?.id === endpoint.id
                    ? "bg-teal-50 text-teal-900"
                    : "hover:bg-slate-50",
                )}
              >
                <Badge
                  variant={methodVariant[endpoint.method]}
                  className="mt-0.5 shrink-0"
                >
                  {endpoint.method}
                </Badge>
                <span className="min-w-0">
                  <span className="block truncate font-mono text-xs">
                    {endpoint.path}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {endpoint.summary}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </Panel>

        {selected && (
          <Panel
            title={selected.summary}
            description={selected.description}
            action={
              <Badge variant={methodVariant[selected.method]}>
                {selected.method}
              </Badge>
            }
            bodyClassName="space-y-4"
          >
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 font-mono text-sm">
              <span className="font-sans text-xs font-semibold text-slate-500">
                {selected.method}
              </span>
              <span className="text-slate-800">
                {apiBaseUrl}
                {selected.path}
              </span>
              <button
                type="button"
                onClick={() =>
                  copyText(`${apiBaseUrl}${selected.path}`, "مسیر")
                }
                className="mr-auto inline-flex items-center gap-1 text-xs text-teal-700 hover:underline"
              >
                <Copy className="size-3.5" />
                کپی
              </button>
            </div>

            {selected.query && selected.query.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-800">
                  پارامترهای Query
                </h3>
                <div className="overflow-x-auto rounded-lg border border-slate-100">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-3 py-2 text-right font-medium">نام</th>
                        <th className="px-3 py-2 text-right font-medium">نوع</th>
                        <th className="px-3 py-2 text-right font-medium">الزامی</th>
                        <th className="px-3 py-2 text-right font-medium">توضیح</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selected.query.map((param) => (
                        <tr key={param.name}>
                          <td className="px-3 py-2 font-mono text-xs text-slate-700">
                            {param.name}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {param.type}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {param.required ? "بله" : "خیر"}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {param.note}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selected.requestExample && (
              <CodeBlock
                title="نمونه Request"
                code={selected.requestExample}
                onCopy={() => copyText(selected.requestExample!, "Request")}
              />
            )}

            <CodeBlock
              title="نمونه Response"
              code={selected.responseExample}
              onCopy={() => copyText(selected.responseExample, "Response")}
            />
          </Panel>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          <Check className="size-4" />
          {toast}
        </div>
      )}
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-100 px-3 py-2">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 break-all font-medium text-slate-800">{value}</p>
    </div>
  );
}

function CodeBlock({
  title,
  code,
  onCopy,
}: {
  title: string;
  code: string;
  onCopy: () => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1 text-xs text-teal-700 hover:underline"
        >
          <Copy className="size-3.5" />
          کپی
        </button>
      </div>
      <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs leading-6 text-emerald-100">
        {code}
      </pre>
    </div>
  );
}
