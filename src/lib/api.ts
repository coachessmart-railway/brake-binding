import {
  ActiveFault,
  CoachDevice,
  DiagnosticFlags,
  PneumaticReading,
} from "@/types/pneumatic";
import { API_BASE_URL } from "./constants";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function isApiConfigured(): boolean {
  return Boolean(API_BASE_URL);
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError(
      "AWS Lambda API URL is not configured yet. Set NEXT_PUBLIC_API_BASE_URL to connect live data.",
      503
    );
  }

  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errMsg = `Request failed with status ${res.status}`;
    try {
      const errBody = await res.json();
      errMsg = errBody?.message || errBody?.error || errBody?.msg || errMsg;
    } catch {
      // ignore json parse error
    }
    throw new ApiError(errMsg, res.status);
  }

  return res.json() as Promise<T>;
}

function toBool(val: unknown): boolean {
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val === 1;
  if (typeof val === "string") {
    const s = val.trim().toLowerCase();
    return (
      s === "true" ||
      s === "1" ||
      s === "yes" ||
      s === "detected" ||
      s === "alarm"
    );
  }
  return false;
}

function toNum(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function unwrapArray(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) return payload as Record<string, unknown>[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    const candidate =
      obj.data ??
      obj.rows ??
      obj.results ??
      obj.coaches ??
      obj.devices ??
      obj.faults ??
      obj.records;
    if (Array.isArray(candidate)) return candidate as Record<string, unknown>[];
    if (candidate && typeof candidate === "object") {
      const nested =
        (candidate as Record<string, unknown>).rows ??
        (candidate as Record<string, unknown>).data;
      if (Array.isArray(nested)) return nested as Record<string, unknown>[];
    }
  }
  return [];
}

export async function getCoachesByLocation(): Promise<CoachDevice[]> {
  if (!isApiConfigured()) {
    return [];
  }

  const raw = await apiFetch<unknown>("/pneumatic/coaches-by-location");
  const rows = unwrapArray(raw);

  return rows.map((r) => ({
    deviceId: String(r.deviceId ?? r.device_id ?? r.imei ?? r.id ?? ""),
    coachNo: String(r.coachNo ?? r.coach_no ?? r.coach ?? "—"),
    trainNo: String(r.trainNo ?? r.train_no ?? r.train ?? "—"),
    location: String(
      r.location ?? r.division_name ?? r.division ?? r.zone ?? "—"
    ),
    divisionName: String(r.division_name ?? r.division ?? r.location ?? ""),
    coachType: String(r.coachType ?? r.coach_type ?? "LHB"),
  }));
}

export interface StatusQueryParams {
  deviceId?: string;
  from_date?: string;
  to_date?: string;
  limit?: number;
}

export async function getPneumaticStatus(
  params: StatusQueryParams
): Promise<PneumaticReading[]> {
  if (!isApiConfigured()) {
    return [];
  }

  const qs = new URLSearchParams();
  if (params.deviceId) qs.set("deviceId", params.deviceId);
  if (params.from_date) qs.set("from_date", params.from_date);
  if (params.to_date) qs.set("to_date", params.to_date);
  if (params.limit) qs.set("limit", String(params.limit));

  const query = qs.toString();
  const raw = await apiFetch<unknown>(
    `/pneumatic/status${query ? `?${query}` : ""}`
  );
  const rows = unwrapArray(raw);

  return rows.map((r, idx) => {
    const flagsObj = (r.flags as Record<string, unknown> | undefined) || r;
    const flags: DiagnosticFlags = {
      brakeBinding: toBool(
        flagsObj.brakeBinding ??
          flagsObj.brake_binding ??
          flagsObj.bb_suspected ??
          flagsObj.bb_flag
      ),
      severeBrakeBinding: toBool(
        flagsObj.severeBrakeBinding ??
          flagsObj.severe_brake_binding ??
          flagsObj.severe_bb ??
          flagsObj.severe_bb_flag
      ),
      crOvercharging: toBool(
        flagsObj.crOvercharging ??
          flagsObj.cr_overcharging ??
          flagsObj.cr_overcharge
      ),
      emergencyBrake: toBool(
        flagsObj.emergencyBrake ??
          flagsObj.emergency_brake ??
          flagsObj.eb_flag ??
          String(r.status || "").toUpperCase().includes("EMERGENCY")
      ),
      dvBcDefect: toBool(
        flagsObj.dvBcDefect ?? flagsObj.dv_bc_defect ?? flagsObj.dv_defect
      ),
    };

    const status = String(
      r.status ?? r.brake_status ?? r.pneumatic_status ?? "NORMAL"
    );

    const ts = String(
      r.timestamp ??
        r.created_at ??
        r.reading_time ??
        r.last_active ??
        r.time ??
        new Date().toISOString()
    );

    return {
      id: (r.id as string | number) ?? idx,
      deviceId: String(r.deviceId ?? r.device_id ?? params.deviceId ?? "—"),
      trainNo: String(r.trainNo ?? r.train_no ?? r.train ?? "—"),
      coachNo: String(r.coachNo ?? r.coach_no ?? r.coach ?? "—"),
      coachType: String(r.coachType ?? r.coach_type ?? "LHB"),
      location: String(r.location ?? r.division_name ?? r.division ?? "—"),
      timestamp: ts,
      bp: toNum(r.bp ?? r.BP ?? r.bp_pressure),
      fp: toNum(r.fp ?? r.FP ?? r.fp_pressure),
      bc: toNum(r.bc ?? r.BC ?? r.bc_pressure),
      cr: toNum(r.cr ?? r.CR ?? r.cr_pressure),
      status,
      appliedTime: (r.appliedTime ?? r.applied_time ?? r.applied ?? null) as
        | string
        | null,
      releasedTime: (r.releasedTime ?? r.released_time ?? r.released ?? null) as
        | string
        | null,
      duration: (r.duration ?? r.brake_duration ?? null) as string | null,
      brakeFault: (r.brakeFault ?? r.brake_fault ?? r.fault ?? null) as
        | string
        | null,
      flags,
    };
  });
}

export async function getActiveFaults(
  params: StatusQueryParams
): Promise<ActiveFault[]> {
  if (!isApiConfigured()) {
    return [];
  }

  const qs = new URLSearchParams();
  if (params.deviceId) qs.set("deviceId", params.deviceId);
  if (params.from_date) qs.set("from_date", params.from_date);
  if (params.to_date) qs.set("to_date", params.to_date);
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();

  const endpoints = [
    `/pneumatic/active-faults${query ? `?${query}` : ""}`,
    `/pneumatic/faults${query ? `?${query}` : ""}`,
  ];

  for (const ep of endpoints) {
    try {
      const raw = await apiFetch<unknown>(ep);
      const rows = unwrapArray(raw);
      return rows.map((r, idx) => ({
        id: String(r.id ?? idx),
        timestamp: String(
          r.timestamp ??
            r.created_at ??
            r.event_time ??
            new Date().toISOString()
        ),
        deviceId: String(r.deviceId ?? r.device_id ?? params.deviceId ?? "—"),
        coachNo: String(r.coachNo ?? r.coach_no ?? "—"),
        trainNo: String(r.trainNo ?? r.train_no ?? "—"),
        location: String(r.location ?? r.division_name ?? "—"),
        faultName: String(
          r.faultName ??
            r.fault_name ??
            r.fault ??
            r.brake_fault ??
            "Pneumatic Fault"
        ),
        message: String(
          r.message ??
            r.event_message ??
            r.description ??
            r.details ??
            "Fault condition detected"
        ),
        severity: String(r.severity || "").toUpperCase().includes("ALARM")
          ? "ALARM"
          : "DETECTED",
      }));
    } catch {
      // Continue to fallback
    }
  }

  const readings = await getPneumaticStatus({
    ...params,
    limit: params.limit || 200,
  });

  const derived: ActiveFault[] = [];
  for (const r of readings) {
    const activeFlags: string[] = [];
    if (r.flags.severeBrakeBinding) activeFlags.push("Severe Brake Binding");
    if (r.flags.brakeBinding) activeFlags.push("Brake Binding");
    if (r.flags.crOvercharging) activeFlags.push("CR Overcharging");
    if (r.flags.emergencyBrake) activeFlags.push("Emergency Brake");
    if (r.flags.dvBcDefect) activeFlags.push("DV BC Defect");
    if (r.brakeFault && r.brakeFault !== "NONE" && r.brakeFault !== "OK") {
      activeFlags.push(r.brakeFault);
    }

    if (activeFlags.length > 0) {
      derived.push({
        id: `${r.deviceId}-${r.timestamp}-${derived.length}`,
        timestamp: r.timestamp,
        deviceId: r.deviceId,
        coachNo: r.coachNo,
        trainNo: r.trainNo,
        location: r.location,
        faultName: activeFlags.join(", "),
        message: `Status: ${r.status} | BP: ${r.bp.toFixed(
          2
        )}, FP: ${r.fp.toFixed(2)}, BC: ${r.bc.toFixed(
          2
        )}, CR: ${r.cr.toFixed(2)} kg/cm²`,
        severity:
          r.flags.severeBrakeBinding || r.flags.emergencyBrake
            ? "ALARM"
            : "DETECTED",
      });
    }
  }

  return derived;
}

export async function downloadPdfReport(
  type: "history" | "faults",
  params: StatusQueryParams
): Promise<void> {
  if (!API_BASE_URL) {
    throw new ApiError(
      "AWS Lambda API URL is not configured yet (NEXT_PUBLIC_API_BASE_URL).",
      503
    );
  }

  const qs = new URLSearchParams();
  if (params.deviceId) qs.set("deviceId", params.deviceId);
  if (params.from_date) qs.set("from_date", params.from_date);
  if (params.to_date) qs.set("to_date", params.to_date);
  if (type === "history") {
    qs.set("limit", String(params.limit || 50000));
  }

  const endpoint =
    type === "history" ? "/pneumatic/export-pdf" : "/pneumatic/export-faults-pdf";
  const url = `${API_BASE_URL}${endpoint}?${qs.toString()}`;

  const res = await fetch(url, { method: "GET" });

  if (!res.ok) {
    throw new ApiError(`Failed to export PDF (HTTP ${res.status})`, res.status);
  }

  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  const dateTag = new Date().toISOString().slice(0, 10);
  a.download =
    type === "history"
      ? `pneumatic-log-history-${dateTag}.pdf`
      : `pneumatic-active-faults-${dateTag}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(blobUrl);
}
