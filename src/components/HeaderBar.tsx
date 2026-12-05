"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  FileSpreadsheet,
  Radio,
  RefreshCw,
  TrainFront,
} from "lucide-react";
import { isApiConfigured } from "@/lib/api";

interface HeaderBarProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
  autoRefresh?: boolean;
  onToggleAutoRefresh?: () => void;
}

export function HeaderBar({
  onRefresh,
  isRefreshing = false,
  autoRefresh = true,
  onToggleAutoRefresh,
}: HeaderBarProps) {
  const pathname = usePathname();
  const isDiagnostics = pathname?.startsWith("/diagnostics");
  const apiReady = isApiConfigured();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand & Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2A5C] text-white shadow-sm">
            <TrainFront className="h-5 w-5 text-[#1A9DF8]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-[#0F2A5C]/10 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-[#0F2A5C] uppercase">
                Smart Coach • Brake Binding
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                  apiReady
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-800"
                }`}
              >
                <Radio className="h-3 w-3" />
                {apiReady ? "AWS Lambda Live" : "Awaiting Lambda API URL"}
              </span>
            </div>
            <h1 className="mt-0.5 font-[family-name:var(--font-poppins)] text-base font-bold tracking-tight text-[#0F2A5C] sm:text-lg">
              PNEUMATIC MONITOR — INDIAN RAILWAYS
            </h1>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {onToggleAutoRefresh && (
            <button
              type="button"
              onClick={onToggleAutoRefresh}
              title="Toggle automatic 15-second live polling"
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                autoRefresh
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  autoRefresh ? "animate-pulse bg-emerald-500" : "bg-slate-400"
                }`}
              />
              Auto-Refresh (15s): {autoRefresh ? "ON" : "OFF"}
            </button>
          )}

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#1A9DF8] ${
                  isRefreshing ? "animate-spin" : ""
                }`}
              />
              Refresh
            </button>
          )}

          {isDiagnostics ? (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2A5C] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#163a7d]"
            >
              <Activity className="h-3.5 w-3.5 text-[#1A9DF8]" />
              Live Dashboard
            </Link>
          ) : (
            <Link
              href="/diagnostics"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2A5C] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#163a7d]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#1A9DF8]" />
              Reports &amp; Live Brake Binding
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
