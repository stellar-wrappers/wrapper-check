"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { DivergencePoint } from "@/lib/domain/types";
import { formatBps } from "@/lib/format";

export interface DivergenceChartProps {
  points: DivergencePoint[];
  tokens: { cryptoId: number; symbol: string }[];
}

interface ChartRow {
  t: string;
  label: string;
  spreadBps: number | null;
}

const INK = "#111111";
const HOT = "#ff5a5f";

export function DivergenceChart({ points, tokens }: DivergenceChartProps) {
  const rows: ChartRow[] = points.map((point) => ({
    t: point.t,
    label: point.t.slice(5, 10),
    spreadBps: point.spreadBps,
  }));

  const gapDays = rows.filter((row) => row.spreadBps === null).length;
  const widest = rows.reduce<number | null>(
    (max, row) =>
      row.spreadBps === null ? max : max === null ? row.spreadBps : Math.max(max, row.spreadBps),
    null,
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-bold uppercase tracking-wide">
          {tokens.map((token) => token.symbol).join(" · ")}
        </p>
        <p className="font-mono">
          widest {formatBps(widest)} · {gapDays} day{gapDays === 1 ? "" : "s"} without two wrappers
        </p>
      </div>

      <div className="h-72 w-full border-[3px] border-ink bg-white p-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 4, left: -12 }}>
            <CartesianGrid stroke={INK} strokeDasharray="2 4" strokeOpacity={0.25} />
            <XAxis
              dataKey="label"
              tick={{ fill: INK, fontSize: 11, fontFamily: "monospace" }}
              interval="preserveStartEnd"
              minTickGap={24}
              stroke={INK}
            />
            <YAxis
              tick={{ fill: INK, fontSize: 11, fontFamily: "monospace" }}
              tickFormatter={(value: number) => `${Math.round(value)}`}
              stroke={INK}
              width={56}
            />
            <Tooltip
              contentStyle={{
                border: `3px solid ${INK}`,
                borderRadius: 0,
                boxShadow: `4px 4px 0 ${INK}`,
                fontFamily: "monospace",
                fontSize: 12,
              }}
              labelFormatter={(label) => `Day ${String(label ?? "")}`}
              formatter={(value) => [
                formatBps(typeof value === "number" ? value : null),
                "spread",
              ]}
            />
            <Line
              type="linear"
              dataKey="spreadBps"
              stroke={HOT}
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 4, fill: HOT, stroke: INK, strokeWidth: 2 }}
              // Gaps stay gaps: no interpolation across days without two wrappers.
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-xs text-neutral-700">
        Daily spread in basis points across the wrappers counted on this page, on one UTC daily
        grid. Missing days are days when fewer than two wrappers reported a price; the line breaks
        rather than guessing.
      </p>
    </div>
  );
}
