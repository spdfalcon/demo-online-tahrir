"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Panel } from "@/components/ui/panel";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import type { NamedValue, SeriesPoint } from "@/lib/analytics/types";

function ChartTooltip({
  active,
  payload,
  label,
  money = true,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
  money?: boolean;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      {label && <p className="mb-1 font-medium text-slate-800">{label}</p>}
      <div className="space-y-1">
        {payload.map((item) => (
          <div key={`${item.name}-${item.value}`} className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ background: item.color }}
            />
            <span className="text-slate-500">{item.name}</span>
            <span className="mr-auto font-medium tabular-nums text-slate-800">
              {money && (item.value ?? 0) > 1000
                ? formatMoney(item.value ?? 0)
                : formatNumber(item.value ?? 0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const axisTick = { fontSize: 11, fill: "#64748b" };

export function ChartCard({
  title,
  description,
  className,
  children,
  heightClass = "h-72",
}: {
  title: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
  heightClass?: string;
}) {
  return (
    <Panel title={title} description={description} className={className} bodyClassName={heightClass}>
      <ResponsiveContainer width="100%" height="100%">
        {children as React.ReactElement}
      </ResponsiveContainer>
    </Panel>
  );
}

export function LineChartCard({
  title,
  description,
  data,
  series,
  money = false,
  className,
}: {
  title: string;
  description?: string;
  data: SeriesPoint[];
  series: Array<{ key: string; color: string; name: string }>;
  money?: boolean;
  className?: string;
}) {
  return (
    <ChartCard title={title} description={description} className={className}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis
          tick={axisTick}
          axisLine={false}
          tickLine={false}
          width={44}
          tickFormatter={(v) =>
            money ? formatNumber(Math.round(Number(v) / 1_000_000)) : formatNumber(Number(v))
          }
        />
        <Tooltip content={<ChartTooltip money={money} />} />
        <Legend formatter={(v) => <span className="text-xs text-slate-600">{v}</span>} />
        {series.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color}
            strokeWidth={2}
            dot={false}
          />
        ))}
      </LineChart>
    </ChartCard>
  );
}

export function AreaChartCard({
  title,
  description,
  data,
  series,
  className,
}: {
  title: string;
  description?: string;
  data: SeriesPoint[];
  series: Array<{ key: string; color: string; name: string }>;
  className?: string;
}) {
  return (
    <ChartCard title={title} description={description} className={className}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis
          tick={axisTick}
          axisLine={false}
          tickLine={false}
          width={44}
          tickFormatter={(v) => formatNumber(Math.round(Number(v) / 1_000_000))}
        />
        <Tooltip content={<ChartTooltip money />} />
        <Legend formatter={(v) => <span className="text-xs text-slate-600">{v}</span>} />
        {series.map((s) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color}
            fill={s.color}
            fillOpacity={0.15}
            strokeWidth={2}
          />
        ))}
      </AreaChart>
    </ChartCard>
  );
}

export function BarChartCard({
  title,
  description,
  data,
  bars,
  xKey = "name",
  money = true,
  layout = "horizontal",
  className,
  stackId,
}: {
  title: string;
  description?: string;
  data: SeriesPoint[];
  bars: Array<{ key: string; color: string; name: string }>;
  xKey?: string;
  money?: boolean;
  layout?: "horizontal" | "vertical";
  className?: string;
  stackId?: string;
}) {
  const vertical = layout === "vertical";
  return (
    <ChartCard title={title} description={description} className={className}>
      <BarChart data={data} layout={vertical ? "vertical" : "horizontal"} margin={{ right: 8 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#e2e8f0"
          vertical={!vertical}
          horizontal={vertical ? false : true}
        />
        {vertical ? (
          <>
            <XAxis
              type="number"
              tick={axisTick}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) =>
                money ? formatNumber(Math.round(Number(v) / 1_000_000)) : formatNumber(Number(v))
              }
            />
            <YAxis
              type="category"
              dataKey={xKey}
              width={88}
              tick={{ fontSize: 11, fill: "#334155" }}
              axisLine={false}
              tickLine={false}
            />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} tick={axisTick} axisLine={false} tickLine={false} />
            <YAxis
              tick={axisTick}
              axisLine={false}
              tickLine={false}
              width={44}
              tickFormatter={(v) =>
                money ? formatNumber(Math.round(Number(v) / 1_000_000)) : formatNumber(Number(v))
              }
            />
          </>
        )}
        <Tooltip content={<ChartTooltip money={money} />} />
        <Legend formatter={(v) => <span className="text-xs text-slate-600">{v}</span>} />
        {bars.map((b) => (
          <Bar
            key={b.key}
            dataKey={b.key}
            name={b.name}
            fill={b.color}
            stackId={stackId}
            radius={
              stackId
                ? [0, 0, 0, 0]
                : vertical
                  ? [0, 4, 4, 0]
                  : [4, 4, 0, 0]
            }
          />
        ))}
      </BarChart>
    </ChartCard>
  );
}

export function PieChartCard({
  title,
  description,
  data,
  className,
  donut = false,
}: {
  title: string;
  description?: string;
  data: NamedValue[];
  className?: string;
  donut?: boolean;
}) {
  return (
    <ChartCard title={title} description={description} className={className}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={donut ? 52 : 0}
          outerRadius={88}
          paddingAngle={2}
        >
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.color ?? "#0f766e"} />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltip money={data.some((d) => d.value > 1000)} />} />
        <Legend
          verticalAlign="bottom"
          formatter={(v) => <span className="text-xs text-slate-600">{v}</span>}
        />
      </PieChart>
    </ChartCard>
  );
}

export function FunnelChartCard({
  title,
  description,
  data,
  className,
}: {
  title: string;
  description?: string;
  data: NamedValue[];
  className?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <Panel title={title} description={description} className={className}>
      <div className="space-y-2">
        {data.map((step, index) => {
          const width = Math.max(28, Math.round((step.value / max) * 100));
          return (
            <div key={step.name} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-xs text-slate-600">{step.name}</span>
              <div className="h-8 flex-1 rounded-md bg-slate-100">
                <div
                  className="flex h-full items-center justify-end rounded-md px-2 text-[11px] font-medium text-white tabular-nums transition-all"
                  style={{
                    width: `${width}%`,
                    background: step.color ?? `hsl(${160 - index * 18} 55% 38%)`,
                  }}
                >
                  {formatNumber(step.value)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
