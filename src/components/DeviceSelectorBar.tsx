"use client";

import React from "react";
import { Cpu, MapPin, Train, Hash } from "lucide-react";
import { CoachDevice } from "@/types/pneumatic";

interface DeviceSelectorBarProps {
  coaches: CoachDevice[];
  selectedDeviceId: string;
  onSelectDevice: (deviceId: string) => void;
  isLoading?: boolean;
}

export function DeviceSelectorBar({
  coaches,
  selectedDeviceId,
  onSelectDevice,
  isLoading = false,
}: DeviceSelectorBarProps) {
  const selected = coaches.find((c) => c.deviceId === selectedDeviceId);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Dropdown */}
        <div className="flex flex-col gap-1.5 sm:min-w-[340px]">
          <label
            htmlFor="coach-device-select"
            className="text-xs font-semibold tracking-wide text-slate-500 uppercase"
          >
            Select Coach / Pneumatic Device
          </label>
          <select
            id="coach-device-select"
            disabled={isLoading || coaches.length === 0}
            value={selectedDeviceId}
            onChange={(e) => onSelectDevice(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-[#1A9DF8] focus:bg-white focus:ring-2 focus:ring-[#1A9DF8]/20 disabled:opacity-60"
          >
            {coaches.length === 0 ? (
              <option value="">
                {isLoading ? "Loading coaches..." : "No coaches available"}
              </option>
            ) : (
              coaches.map((c) => (
                <option key={c.deviceId} value={c.deviceId}>
                  {c.coachNo} — Train {c.trainNo} ({c.deviceId}) • {c.location}
                </option>
              ))
            )}
          </select>
        </div>

        {/* Metadata Info Pills */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F2A5C]/10 text-[#0F2A5C]">
              <Train className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Train No
              </p>
              <p className="truncate text-sm font-bold text-slate-900">
                {selected?.trainNo || "—"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
              <Hash className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Coach No
              </p>
              <p className="truncate text-sm font-bold text-slate-900">
                {selected?.coachNo || "—"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
              <Cpu className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Device ID
              </p>
              <p className="truncate font-mono text-xs font-bold text-slate-900">
                {selected?.deviceId || "—"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <MapPin className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Location
              </p>
              <p className="truncate text-sm font-bold text-slate-900">
                {selected?.location || "—"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
