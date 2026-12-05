"use client";

import React from "react";
import { GAUGE_CONFIGS } from "@/lib/constants";
import { PneumaticReading } from "@/types/pneumatic";
import { PressureGauge } from "./PressureGauge";

interface GaugesGridProps {
  latestReading: PneumaticReading | null;
  isLoading?: boolean;
}

export function GaugesGrid({
  latestReading,
  isLoading = false,
}: GaugesGridProps) {
  if (isLoading && !latestReading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    );
  }

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {GAUGE_CONFIGS.map((cfg) => {
        const val = latestReading ? latestReading[cfg.key] : 0;
        return (
          <PressureGauge
            key={cfg.key}
            label={cfg.label}
            shortLabel={cfg.shortLabel}
            value={val}
            maxValue={cfg.maxValue}
            standardValue={cfg.standardValue}
            standardText={cfg.standardText}
            color={cfg.color}
            bgTint={cfg.bgTint}
            borderTint={cfg.borderTint}
          />
        );
      })}
    </section>
  );
}
