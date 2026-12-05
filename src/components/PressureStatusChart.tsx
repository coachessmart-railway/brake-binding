"use client";

import React, { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Calendar, LineChart as LineChartIcon } from "lucide-react";
import {
  formatIST,
  formatISTShortTime,
  TIMEFRAME_OPTIONS,
} from "@/lib/constants";
import { PneumaticReading, TimeframeKey } from "@/types/pneumatic";

interface PressureStatusChartProps {
  readings: PneumaticReading[];
  timeframe: TimeframeKey;
  onTimeframeChange: (tf: TimeframeKey) => void;
  fromDate: string;
  toDate: string;
  onCustomDateChange: (from: string, to: string) => void;
  isLoading?: boolean;
}

const SERIES = [
  { key: "bp", label: "BP (Brake Pipe)", color: "#2563EB" },
  { key: "bc", label: "BC (Brake Cylinder)", color: "#DC2626" },
  { key: "fp", label: "FP (Feed Pipe)", color: "#059669" },
  { key: "cr", label: "CR (Control Reservoir)", color: "#D97706" },
] as const;

export function PressureStatusChart({
  readings,
  timeframe,
  onTimeframeChange,
  fromDate,
  toDate,
  onCustomDateChange,
  isLoading = false,
}: PressureStatusChartProps) {
  const [visibleLines, setVisibleLines] = useState<Record<string, boolean>>({
    bp: true,
    bc: true,
    fp: true,
    cr: true,
  });

  const toggleLine = (key: string) => {
    setVisibleLines((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const chartData = useMemo(() => {
    // Sort chronologically ascending for time-series chart
    return [...readings]
      .sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      )
      .map((r) => ({
        timeLabel: formatISTShortTime(r.timestamp),
        fullTime: formatIST(r.timestamp),
        bp: Number(r.bp.toFixed(2)),
        bc: Number(r.bc.toFixed(2)),
        fp: Number(r.fp.toFixed(2)),
        cr: Number(r.cr.toFixed(2)),
      }));
  }, [readings]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F2A5C]/10 text-[#0F2A5C]">
            <LineChartIcon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-[family-name:var(--font-poppins)] text-base font-bold text-slate-900">
              Pressure Status Engine
            </h3>
            <p className="text-xs text-slate-500">
              Multi-line pneumatic telemetry (kg/cm²) over time (IST)
            </p>
          </div>
        </div>

        {/* Controls: Line Checkboxes + Timeframe Selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
            {SERIES.map((s) => (
              <label
                key={s.key}
                className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700 select-none"
              >
                <input
                  type="checkbox"
                  checked={visibleLines[s.key]}
                  onChange={() => toggleLine(s.key)}
                  className="h-3.5 w-3.5 rounded accent-[#0F2A5C]"
                />
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span>{s.key.toUpperCase()}</span>
              </label>
            ))}
          </div>

          <select
            aria-label="Select Timeframe"
            value={timeframe}
            onChange={(e) => onTimeframeChange(e.target.value as TimeframeKey)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-[#1A9DF8] focus:ring-2 focus:ring-[#1A9DF8]/20"
          >
            {TIMEFRAME_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Custom Date Range Picker */}
      {timeframe === "CUSTOM" && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-sky-200 bg-sky-50/60 p-3 text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-[#0F2A5C]">
            <Calendar className="h-4 w-4 text-[#1A9DF8]" />
            Custom Range:
          </span>
          <label className="flex items-center gap-1.5 font-medium text-slate-700">
            From:
            <input
              type="datetime-local"
              value={fromDate}
              onChange={(e) => onCustomDateChange(e.target.value, toDate)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800"
            />
          </label>
          <label className="flex items-center gap-1.5 font-medium text-slate-700">
            To:
            <input
              type="datetime-local"
              value={toDate}
              onChange={(e) => onCustomDateChange(fromDate, e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800"
            />
          </label>
        </div>
      )}

      {/* Chart Area */}
      <div className="mt-4 h-[320px] w-full">
        {isLoading && chartData.length === 0 ? (
          <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
        ) : chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
            No pressure readings found for the selected timeframe.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="timeLabel"
                tick={{ fontSize: 11, fill: "#64748B" }}
                minTickGap={24}
              />
              <YAxis
                domain={[0, 8]}
                tick={{ fontSize: 11, fill: "#64748B" }}
                unit=" kg"
                width={52}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#E2E8F0",
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                  boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                }}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.fullTime || ""
                }
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              {SERIES.map(
                (s) =>
                  visibleLines[s.key] && (
                    <Line
                      key={s.key}
                      type="monotone"
                      dataKey={s.key}
                      name={s.label}
                      stroke={s.color}
                      strokeWidth={2.2}
                      dot={false}
                      activeDot={{ r: 4 }}
                      isAnimationActive={false}
                    />
                  )
              )}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
