"use client";

import React from "react";
import Link from "next/link";
import { AlertOctagon, ArrowRight, CheckCircle2 } from "lucide-react";
import { formatIST } from "@/lib/constants";
import { ActiveFault } from "@/types/pneumatic";

interface ActiveFaultsPreviewProps {
  faults: ActiveFault[];
  isLoading?: boolean;
}

export function ActiveFaultsPreview({
  faults,
  isLoading = false,
}: ActiveFaultsPreviewProps) {
  const latestFive = faults.slice(0, 5);

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertOctagon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-[family-name:var(--font-poppins)] text-sm font-bold text-slate-900">
              Active Faults
            </h3>
            <p className="text-[11px] text-slate-500">
              Latest 5 pneumatic fault events
            </p>
          </div>
        </div>

        <Link
          href="/diagnostics?tab=faults"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A9DF8] hover:text-[#0F2A5C]"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-3 flex-1">
        {isLoading && latestFive.length === 0 ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-14 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : latestFive.length === 0 ? (
          <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-center">
            <CheckCircle2 className="h-7 w-7 text-emerald-500" />
            <p className="mt-2 text-xs font-semibold text-slate-700">
              No Active Faults Detected
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              All pneumatic brake parameters are within normal thresholds.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {latestFive.map((fault) => (
              <li
                key={fault.id}
                className="rounded-xl border border-red-100 bg-red-50/40 p-3 transition hover:bg-red-50/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-red-700">
                    {fault.faultName}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 border border-slate-200">
                    {fault.deviceId}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-700 line-clamp-2">
                  {fault.message}
                </p>
                <p className="mt-1 text-[10px] font-medium text-slate-500">
                  {formatIST(fault.timestamp)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
