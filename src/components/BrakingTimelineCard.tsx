"use client";

import React, { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity } from "lucide-react";
import { formatIST, formatISTShortTime } from "@/lib/constants";
import { PneumaticReading } from "@/types/pneumatic";

interface BrakingTimelineCardProps {
  readings: PneumaticReading[];
  isLoading?: boolean;
}

function isBrakeApplied(r: PneumaticReading): boolean {
  const s = (r.status || "").toUpperCase();
  return (
    r.bc >= 0.4 ||
    s.includes("APPLIED") ||
    s.includes("EMERGENCY") ||
    s.includes("SERVICE") ||
    s.includes("BB")
  );
}

export function BrakingTimelineCard({
  readings,
  isLoading = false,
}: BrakingTimelineCardProps) {
  const sorted = useMemo(
    () =>
      [...readings].sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      ),
    [readings]
  );

  const chartData = useMemo(
    () =>
      sorted.map((r) => {
        const applied = isBrakeApplied(r);
        return {
          timeLabel: formatISTShortTime(r.timestamp),
          fullTime: formatIST(r.timestamp),
          bc: Number(r.bc.toFixed(2)),
          bcApplied: applied ? Number(r.bc.toFixed(2)) : null,
          bcReleased: !applied ? Number(r.bc.toFixed(2)) : null,
          applied,
          status: r.status,
        };
      }),
    [sorted]
  );

  return (
    <section className="flex flex-col justify-between rounded-2xl border border-[#1e3a6d] bg-gradient-to-br from-[#0B172E] via-[#0F2A5C] to-[#0A1935] p-5 text-white shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-[#1A9DF8]">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-[family-name:var(--font-poppins)] text-sm font-bold text-white">
              Brake Cylinder &amp; Braking Timeline
            </h3>
            <p className="text-[11px] text-slate-300">
              BC Pressure trend (0–3.8 kg/cm²) &amp; state transition strip
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-medium">
          <span className="flex items-center gap-1.5 text-red-300">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
            Brake Applied
          </span>
          <span className="flex items-center gap-1.5 text-emerald-300">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            Brake Released
          </span>
        </div>
      </div>

      {/* BC Chart */}
      <div className="mt-4 h-[210px] w-full">
        {isLoading && chartData.length === 0 ? (
          <div className="h-full w-full animate-pulse rounded-xl bg-white/10" />
        ) : chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-white/15 text-xs text-slate-300">
            No Brake Cylinder timeline data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 8, right: 12, left: -10, bottom: 2 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.08)"
              />
              <XAxis
                dataKey="timeLabel"
                tick={{ fontSize: 10, fill: "#94A3B8" }}
                minTickGap={24}
              />
              <YAxis
                domain={[0, 4]}
                tick={{ fontSize: 10, fill: "#94A3B8" }}
                unit=" kg"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  borderColor: "#334155",
                  borderRadius: "0.75rem",
                  color: "#F8FAFC",
                  fontSize: "12px",
                }}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.fullTime || ""
                }
              />
              <Line
                type="monotone"
                dataKey="bc"
                name="BC (kg/cm²)"
                stroke="#38BDF8"
                strokeWidth={1.5}
                strokeOpacity={0.35}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="bcApplied"
                name="Brake Applied (BC)"
                stroke="#EF4444"
                strokeWidth={2.5}
                dot={false}
                connectNulls={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="bcReleased"
                name="Brake Released (BC)"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={false}
                connectNulls={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Horizontal Braking Timeline Color Strip */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold tracking-wider text-slate-300 uppercase">
          <span>Braking Timeline Strip</span>
          <span>
            {chartData.length > 0
              ? `${chartData[0].timeLabel} → ${chartData[chartData.length - 1].timeLabel}`
              : "—"}
          </span>
        </div>
        <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-white/10 ring-1 ring-white/15">
          {chartData.length === 0 ? (
            <div className="h-full w-full bg-slate-700" />
          ) : (
            chartData.map((pt, idx) => (
              <div
                key={idx}
                title={`${pt.fullTime} • ${pt.status} (BC: ${pt.bc} kg/cm²)`}
                className={`h-full flex-1 ${
                  pt.applied ? "bg-red-500" : "bg-emerald-400"
                }`}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
}
