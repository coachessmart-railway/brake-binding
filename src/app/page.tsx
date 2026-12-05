"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import {
  ApiError,
  getActiveFaults,
  getCoachesByLocation,
  getPneumaticStatus,
} from "@/lib/api";
import { TIMEFRAME_OPTIONS } from "@/lib/constants";
import {
  ActiveFault,
  CoachDevice,
  PneumaticReading,
  TimeframeKey,
} from "@/types/pneumatic";
import { HeaderBar } from "@/components/HeaderBar";
import { DeviceSelectorBar } from "@/components/DeviceSelectorBar";
import { HeroStatusBanner } from "@/components/HeroStatusBanner";
import { GaugesGrid } from "@/components/GaugesGrid";
import { PressureStatusChart } from "@/components/PressureStatusChart";
import { DiagnosticFlagsGrid } from "@/components/DiagnosticFlagsGrid";
import { ActiveFaultsPreview } from "@/components/ActiveFaultsPreview";
import { BrakingTimelineCard } from "@/components/BrakingTimelineCard";
import { RecentHistoryPreview } from "@/components/RecentHistoryPreview";

function toLocalInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate()
  )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function PneumaticDashboardPage() {
  const [coaches, setCoaches] = useState<CoachDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [readings, setReadings] = useState<PneumaticReading[]>([]);
  const [faults, setFaults] = useState<ActiveFault[]>([]);

  const [timeframe, setTimeframe] = useState<TimeframeKey>("1H");
  const [fromDate, setFromDate] = useState<string>(() =>
    toLocalInputValue(new Date(Date.now() - 60 * 60 * 1000))
  );
  const [toDate, setToDate] = useState<string>(() =>
    toLocalInputValue(new Date())
  );

  const [autoRefresh, setAutoRefresh] = useState(true);
  const [isLoadingCoaches, setIsLoadingCoaches] = useState(true);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Load coaches on mount
  useEffect(() => {
    let active = true;
    setIsLoadingCoaches(true);
    setErrorBanner(null);

    getCoachesByLocation()
      .then((list) => {
        if (!active) return;
        setCoaches(list);
        if (list.length > 0) {
          setSelectedDeviceId((prev) => prev || list[0].deviceId);
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorBanner(
          err instanceof Error
            ? err.message
            : "Failed to load coaches from AWS Lambda API."
        );
      })
      .finally(() => {
        if (active) setIsLoadingCoaches(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const computeQueryRange = useCallback(() => {
    const tfMeta = TIMEFRAME_OPTIONS.find((t) => t.key === timeframe);
    if (timeframe === "CUSTOM") {
      return {
        from_date: fromDate ? new Date(fromDate).toISOString() : undefined,
        to_date: toDate ? new Date(toDate).toISOString() : undefined,
        limit: tfMeta?.limit || 2000,
      };
    }

    const now = new Date();
    const minutes = tfMeta?.minutes ?? 60;
    const start = new Date(now.getTime() - minutes * 60 * 1000);
    return {
      from_date: start.toISOString(),
      to_date: now.toISOString(),
      limit: tfMeta?.limit || 600,
    };
  }, [timeframe, fromDate, toDate]);

  const fetchTelemetry = useCallback(async () => {
    if (!selectedDeviceId) return;
    setIsLoadingData(true);
    setErrorBanner(null);

    const range = computeQueryRange();
    try {
      const [statusRows, faultRows] = await Promise.all([
        getPneumaticStatus({
          deviceId: selectedDeviceId,
          ...range,
        }),
        getActiveFaults({
          deviceId: selectedDeviceId,
          from_date: range.from_date,
          to_date: range.to_date,
          limit: 50,
        }),
      ]);

      setReadings(statusRows);
      setFaults(faultRows);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorBanner(`API Error (${err.status}): ${err.message}`);
      } else {
        setErrorBanner("Failed to fetch pneumatic telemetry. Check network.");
      }
    } finally {
      setIsLoadingData(false);
    }
  }, [selectedDeviceId, computeQueryRange]);

  useEffect(() => {
    fetchTelemetry();
  }, [fetchTelemetry]);

  // 15-second auto-refresh
  useEffect(() => {
    if (!autoRefresh || !selectedDeviceId) return;
    const timer = setInterval(() => {
      fetchTelemetry();
    }, 15000);
    return () => clearInterval(timer);
  }, [autoRefresh, selectedDeviceId, fetchTelemetry]);

  const latestReading = useMemo(() => {
    if (readings.length === 0) return null;
    return [...readings].sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )[0];
  }, [readings]);

  return (
    <div className="min-h-screen bg-[#F9FAFC]">
      <HeaderBar
        onRefresh={fetchTelemetry}
        isRefreshing={isLoadingData}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
      />

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 sm:px-6">
        {errorBanner && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorBanner}</span>
          </div>
        )}

        {/* Coach / Device Selector & Metadata */}
        <DeviceSelectorBar
          coaches={coaches}
          selectedDeviceId={selectedDeviceId}
          onSelectDevice={setSelectedDeviceId}
          isLoading={isLoadingCoaches}
        />

        {/* Hero Status Banner */}
        <HeroStatusBanner
          latestReading={latestReading}
          isLoading={isLoadingData}
        />

        {/* 4 Pneumatic Pressure Gauges */}
        <GaugesGrid
          latestReading={latestReading}
          isLoading={isLoadingData}
        />

        {/* Interactive Multi-Line Pressure Status Chart */}
        <PressureStatusChart
          readings={readings}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          fromDate={fromDate}
          toDate={toDate}
          onCustomDateChange={(f, t) => {
            setFromDate(f);
            setToDate(t);
          }}
          isLoading={isLoadingData}
        />

        {/* 5 Diagnostic Flag Cards */}
        <DiagnosticFlagsGrid
          flags={latestReading?.flags || null}
          isLoading={isLoadingData}
        />

        {/* Active Faults Preview + Dark-Navy Braking Timeline */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ActiveFaultsPreview
              faults={faults}
              isLoading={isLoadingData}
            />
          </div>
          <div className="lg:col-span-7">
            <BrakingTimelineCard
              readings={readings}
              isLoading={isLoadingData}
            />
          </div>
        </div>

        {/* Recent Log History Preview */}
        <RecentHistoryPreview
          readings={readings}
          isLoading={isLoadingData}
        />
      </main>
    </div>
  );
}
