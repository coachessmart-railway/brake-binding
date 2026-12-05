"use client";

import React from "react";
import { Clock, Timer, Radio } from "lucide-react";
import { formatIST, getStatusStyle } from "@/lib/constants";
import { PneumaticReading } from "@/types/pneumatic";

interface HeroStatusBannerProps {
  latestReading: PneumaticReading | null;
  isLoading?: boolean;
}

export function HeroStatusBanner({
  latestReading,
  isLoading = false,
}: HeroStatusBannerProps) {
  if (isLoading && !latestReading) {
    return (
      <div className="h-28 w-full animate-pulse rounded-2xl bg-slate-200" />
    );
  }

  const statusText = latestReading?.status || "SENSOR OFFLINE";
  const style = getStatusStyle(statusText);

  return (
    <section
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${style.gradient} p-5 text-white shadow-md sm:p-6`}
    >
      {/* Subtle geometric accent */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-white/85 uppercase">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            Live Pneumatic Brake Status
          </div>
          <div className="mt-1.5 flex items-center gap-3">
            <span className={`h-3 w-3 rounded-full ${style.dotColor} ring-4 ring-white/25`} />
            <h2 className="font-[family-name:var(--font-poppins)] text-2xl font-bold tracking-tight sm:text-3xl">
              {statusText.toUpperCase()}
            </h2>
          </div>
          {latestReading?.brakeFault &&
            latestReading.brakeFault !== "NONE" &&
            latestReading.brakeFault !== "OK" && (
              <p className="mt-1.5 text-xs font-medium text-white/90">
                Active Fault Note: {latestReading.brakeFault}
              </p>
            )}
        </div>

        {/* Last Active & Duration Badges */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl bg-black/20 px-3.5 py-2 backdrop-blur-xs">
            <Clock className="h-4 w-4 text-white/80" />
            <div>
              <p className="text-[10px] font-medium tracking-wider text-white/75 uppercase">
                Last Active
              </p>
              <p className="text-xs font-semibold text-white">
                {latestReading ? formatIST(latestReading.timestamp) : "No data"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-white/15 px-3.5 py-2 backdrop-blur-xs">
            <Timer className="h-4 w-4 text-white/90" />
            <div>
              <p className="text-[10px] font-medium tracking-wider text-white/75 uppercase">
                Duration
              </p>
              <p className="text-xs font-semibold text-white">
                {latestReading?.duration || "Live"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
