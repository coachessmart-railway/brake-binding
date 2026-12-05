"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import { DIAGNOSTIC_FLAGS_META } from "@/lib/constants";
import { DiagnosticFlags } from "@/types/pneumatic";

interface DiagnosticFlagsGridProps {
  flags: DiagnosticFlags | null;
  isLoading?: boolean;
}

export function DiagnosticFlagsGrid({
  flags,
  isLoading = false,
}: DiagnosticFlagsGridProps) {
  if (isLoading && !flags) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    );
  }

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <ShieldAlert className="h-4 w-4 text-[#0F2A5C]" />
        <h3 className="font-[family-name:var(--font-poppins)] text-sm font-bold tracking-wide text-slate-800 uppercase">
          Diagnostic Flags
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {DIAGNOSTIC_FLAGS_META.map((meta) => {
          const isTriggered = flags ? flags[meta.key] : false;

          return (
            <div
              key={meta.key}
              className={`group relative flex flex-col justify-between rounded-2xl border p-4 shadow-2xs transition ${
                isTriggered
                  ? "border-red-200 bg-red-50/70"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold text-slate-800">
                  {meta.label}
                </span>

                {/* Tooltip trigger */}
                <div className="relative">
                  <button
                    type="button"
                    aria-label={`Info about ${meta.label}`}
                    className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </button>
                  <div className="pointer-events-none absolute right-0 top-6 z-20 hidden w-52 rounded-xl border border-slate-200 bg-slate-900 p-2.5 text-[11px] leading-relaxed text-white shadow-lg group-hover:block">
                    {meta.tooltip}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    isTriggered
                      ? "bg-red-600 text-white"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {isTriggered ? (
                    <AlertTriangle className="h-3 w-3" />
                  ) : (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  {isTriggered ? meta.alarmLabel : "OK"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
