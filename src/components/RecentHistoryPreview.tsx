"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, History } from "lucide-react";
import { formatIST, getStatusStyle } from "@/lib/constants";
import { PneumaticReading } from "@/types/pneumatic";

interface RecentHistoryPreviewProps {
  readings: PneumaticReading[];
  isLoading?: boolean;
}

export function RecentHistoryPreview({
  readings,
  isLoading = false,
}: RecentHistoryPreviewProps) {
  const latestRows = [...readings]
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
    .slice(0, 8);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F2A5C]/10 text-[#0F2A5C]">
            <History className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-[family-name:var(--font-poppins)] text-sm font-bold text-slate-900">
              Recent Pneumatic Log History
            </h3>
            <p className="text-[11px] text-slate-500">
              Latest telemetry packets from AWS Lambda / firmware device
            </p>
          </div>
        </div>

        <Link
          href="/diagnostics"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A9DF8] hover:text-[#0F2A5C]"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-3 overflow-x-auto">
        {isLoading && latestRows.length === 0 ? (
          <div className="h-40 w-full animate-pulse rounded-xl bg-slate-100" />
        ) : latestRows.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No recent log readings available.
          </div>
        ) : (
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="py-2.5 pr-3">Timestamp (IST)</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Coach / Type</th>
                <th className="py-2.5 px-3 text-right">BP</th>
                <th className="py-2.5 px-3 text-right">FP</th>
                <th className="py-2.5 px-3 text-right">CR</th>
                <th className="py-2.5 pl-3 text-right">BC (kg/cm²)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {latestRows.map((row, idx) => {
                const st = getStatusStyle(row.status);
                return (
                  <tr key={`${row.timestamp}-${idx}`} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-medium text-slate-700 whitespace-nowrap">
                      {formatIST(row.timestamp)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${st.badgeBg} ${st.badgeText}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                      {row.coachNo} ({row.coachType || "LHB"})
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-blue-600">
                      {row.bp.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-600">
                      {row.fp.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-amber-600">
                      {row.cr.toFixed(2)}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono font-bold text-red-600">
                      {row.bc.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
