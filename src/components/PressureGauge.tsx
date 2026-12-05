"use client";

import React from "react";

interface PressureGaugeProps {
  label: string;
  shortLabel: string;
  value: number;
  maxValue: number;
  standardValue: number;
  standardText: string;
  color: string;
  bgTint: string;
  borderTint: string;
}

export function PressureGauge({
  label,
  shortLabel,
  value,
  maxValue,
  standardValue,
  standardText,
  color,
  bgTint,
  borderTint,
}: PressureGaugeProps) {
  const clamped = Math.max(0, Math.min(value, maxValue));
  const pct = clamped / maxValue;
  const stdPct = Math.max(0, Math.min(standardValue / maxValue, 1));

  // Semi-circle SVG geometry
  const radius = 64;
  const strokeWidth = 12;
  const cx = 80;
  const cy = 78;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  // Needle / standard marker angle (-180deg to 0deg)
  const stdAngle = -Math.PI + stdPct * Math.PI;
  const stdX1 = cx + (radius - 10) * Math.cos(stdAngle);
  const stdY1 = cy + (radius - 10) * Math.sin(stdAngle);
  const stdX2 = cx + (radius + 9) * Math.cos(stdAngle);
  const stdY2 = cy + (radius + 9) * Math.sin(stdAngle);

  const needleAngle = -Math.PI + pct * Math.PI;
  const needleX = cx + (radius - 16) * Math.cos(needleAngle);
  const needleY = cy + (radius - 16) * Math.sin(needleAngle);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wide text-slate-700">
          {label}
        </span>
        <span
          className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase"
          style={{
            backgroundColor: bgTint,
            color,
            border: `1px solid ${borderTint}`,
          }}
        >
          {shortLabel}
        </span>
      </div>

      {/* Semi-circular Gauge */}
      <div className="my-2 flex flex-col items-center">
        <svg viewBox="0 0 160 95" className="w-full max-w-[190px] overflow-visible">
          {/* Background Track */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Active Value Arc */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-500 ease-out"
          />

          {/* Standard Target Tick */}
          <line
            x1={stdX1}
            y1={stdY1}
            x2={stdX2}
            y2={stdY2}
            stroke="#0F2A5C"
            strokeWidth={2}
            strokeLinecap="round"
          />

          {/* Needle */}
          <line
            x1={cx}
            y1={cy}
            x2={needleX}
            y2={needleY}
            stroke="#0F172A"
            strokeWidth={2.5}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
          <circle cx={cx} cy={cy} r={4.5} fill="#0F172A" />

          {/* Min / Max labels */}
          <text
            x={cx - radius}
            y={cy + 14}
            textAnchor="middle"
            className="fill-slate-400 text-[9px] font-medium"
          >
            0
          </text>
          <text
            x={cx + radius}
            y={cy + 14}
            textAnchor="middle"
            className="fill-slate-400 text-[9px] font-medium"
          >
            {maxValue}
          </text>
        </svg>

        <div className="-mt-2 text-center">
          <span className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-slate-900">
            {value.toFixed(2)}
          </span>
          <span className="ml-1 text-xs font-medium text-slate-500">
            kg/cm²
          </span>
        </div>
      </div>

      <div className="mt-1 border-t border-slate-100 pt-2 text-center text-[11px] font-medium text-slate-500">
        {standardText}
      </div>
    </div>
  );
}
