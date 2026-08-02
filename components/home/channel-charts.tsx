"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { channelColors, channelLabels } from "@/lib/data/channels";
import { getLocationName } from "@/lib/data/locations";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import type { Channel, LocationId } from "@/lib/types";
import { Panel } from "@/components/ui/panel";

type ChannelRow = { key: Channel; amount: number; count: number };
type LocationRow = { locationId: LocationId; amount: number; count: number };
type DailyRow = {
  label: string;
  online: number;
  instore: number;
  wholesale: number;
};

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      {label && <p className="mb-1 font-medium text-slate-800">{label}</p>}
      <div className="space-y-1">
        {payload.map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ background: item.color }}
            />
            <span className="text-slate-500">{item.name}</span>
            <span className="mr-auto font-medium tabular-nums text-slate-800">
              {formatMoney(item.value ?? 0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChannelCharts({
  channelBreakdown,
  salesByLocation,
  dailyChannelSeries,
}: {
  channelBreakdown: ChannelRow[];
  salesByLocation: LocationRow[];
  dailyChannelSeries: DailyRow[];
}) {
  const pieData = channelBreakdown.map((row) => ({
    name: channelLabels[row.key],
    value: row.amount,
    key: row.key,
  }));

  const locationData = salesByLocation.map((row) => ({
    name: getLocationName(row.locationId).replace("شعبه ", ""),
    amount: row.amount,
    count: row.count,
  }));

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <Panel
        title="سهم کانال‌های فروش"
        description="تفکیک آنلاین، حضوری و عمده"
        className="xl:col-span-1"
        bodyClassName="h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={88}
              paddingAngle={3}
            >
              {pieData.map((entry) => (
                <Cell key={entry.key} fill={channelColors[entry.key]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
            <Legend
              verticalAlign="bottom"
              formatter={(value) => (
                <span className="text-xs text-slate-600">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </Panel>

      <Panel
        title="روند فروش کانالی"
        description="مقایسه روزانه در بازه انتخاب‌شده"
        className="xl:col-span-2"
        bodyClassName="h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dailyChannelSeries} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
              width={48}
              tickFormatter={(v) => formatNumber(Math.round(v / 1_000_000))}
            />
            <Tooltip content={<ChartTooltip />} />
            <Legend
              formatter={(value) => (
                <span className="text-xs text-slate-600">{value}</span>
              )}
            />
            <Bar
              dataKey="online"
              name="آنلاین"
              stackId="a"
              fill={channelColors.online}
              radius={[0, 0, 0, 0]}
            />
            <Bar
              dataKey="instore"
              name="حضوری"
              stackId="a"
              fill={channelColors.instore}
            />
            <Bar
              dataKey="wholesale"
              name="عمده"
              stackId="a"
              fill={channelColors.wholesale}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <Panel
        title="فروش به‌تفکیک شعبه / فروشگاه"
        description="مبالغ بر حسب میلیون تومان در محور"
        className="xl:col-span-3"
        bodyClassName="h-64"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={locationData} layout="vertical" margin={{ right: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatNumber(Math.round(v / 1_000_000))}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={90}
              tick={{ fontSize: 12, fill: "#334155" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="amount" name="فروش" fill="#0f766e" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>
    </div>
  );
}
