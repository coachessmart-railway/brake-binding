import { TimeframeKey } from "@/types/pneumatic";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "";

export const GAUGE_CONFIGS = [
  {
    key: "bp" as const,
    label: "BP (Brake Pipe)",
    shortLabel: "BP",
    standardText: "Standard: 5.0 kg/cm²",
    standardValue: 5.0,
    maxValue: 8.0,
    color: "#2563EB",
    bgTint: "#EFF6FF",
    borderTint: "#BFDBFE",
  },
  {
    key: "fp" as const,
    label: "FP (Feed Pipe)",
    shortLabel: "FP",
    standardText: "Standard: 6.0 kg/cm²",
    standardValue: 6.0,
    maxValue: 8.0,
    color: "#059669",
    bgTint: "#ECFDF5",
    borderTint: "#A7F3D0",
  },
  {
    key: "bc" as const,
    label: "BC (Brake Cylinder)",
    shortLabel: "BC",
    standardText: "Standard: 0.0 / 3.8 kg/cm²",
    standardValue: 3.8,
    maxValue: 6.0,
    color: "#DC2626",
    bgTint: "#FEF2F2",
    borderTint: "#FECACA",
  },
  {
    key: "cr" as const,
    label: "CR (Control Reservoir)",
    shortLabel: "CR",
    standardText: "Standard: 5.0 kg/cm²",
    standardValue: 5.0,
    maxValue: 8.0,
    color: "#D97706",
    bgTint: "#FFFBEB",
    borderTint: "#FDE68A",
  },
];

export const DIAGNOSTIC_FLAGS_META = [
  {
    key: "brakeBinding" as const,
    label: "Brake Binding",
    alarmLabel: "DETECTED",
    tooltip: "Potential wheel lock or brake friction during movement.",
  },
  {
    key: "severeBrakeBinding" as const,
    label: "Severe Brake Binding",
    alarmLabel: "ALARM",
    tooltip: "Severe friction or locking of the wheels.",
  },
  {
    key: "crOvercharging" as const,
    label: "CR Overcharging",
    alarmLabel: "DETECTED",
    tooltip: "Control Reservoir pressure exceeding safe limits.",
  },
  {
    key: "emergencyBrake" as const,
    label: "Emergency Brake",
    alarmLabel: "ALARM",
    tooltip: "Emergency braking event detected by the system.",
  },
  {
    key: "dvBcDefect" as const,
    label: "DV BC Defect",
    alarmLabel: "DETECTED",
    tooltip: "Distributor Valve or Brake Cylinder response anomaly.",
  },
];

export const TIMEFRAME_OPTIONS: { key: TimeframeKey; label: string; minutes?: number; limit: number }[] = [
  { key: "1M", label: "1M", minutes: 1, limit: 120 },
  { key: "15M", label: "15M", minutes: 15, limit: 300 },
  { key: "1H", label: "1H", minutes: 60, limit: 600 },
  { key: "24H", label: "24H", minutes: 1440, limit: 1500 },
  { key: "CUSTOM", label: "Custom Date Range", limit: 2000 },
];

export interface StatusStyle {
  gradient: string;
  badgeBg: string;
  badgeText: string;
  dotColor: string;
  category: "green" | "red" | "orange" | "purple" | "slate";
}

export function getStatusStyle(statusRaw?: string | null): StatusStyle {
  const status = (statusRaw || "SENSOR OFFLINE").toUpperCase().trim();

  if (
    status.includes("NORMAL") ||
    status.includes("RELEASED")
  ) {
    return {
      gradient: "from-emerald-600 via-emerald-600 to-teal-700",
      badgeBg: "bg-emerald-100",
      badgeText: "text-emerald-800",
      dotColor: "bg-emerald-400",
      category: "green",
    };
  }

  if (
    status.includes("EMERGENCY") ||
    status.includes("APPLIED") ||
    status.includes("BB SUSPECTED") ||
    status.includes("SEVERE BB")
  ) {
    return {
      gradient: "from-red-600 via-rose-600 to-red-800",
      badgeBg: "bg-red-100",
      badgeText: "text-red-800",
      dotColor: "bg-red-400",
      category: "red",
    };
  }

  if (status.includes("SERVICE") || status.includes("LEAKAGE")) {
    return {
      gradient: "from-amber-500 via-orange-600 to-orange-700",
      badgeBg: "bg-amber-100",
      badgeText: "text-amber-800",
      dotColor: "bg-amber-300",
      category: "orange",
    };
  }

  if (status.includes("ISOLATED")) {
    return {
      gradient: "from-purple-600 via-violet-700 to-purple-800",
      badgeBg: "bg-purple-100",
      badgeText: "text-purple-800",
      dotColor: "bg-purple-300",
      category: "purple",
    };
  }

  return {
    gradient: "from-slate-600 via-slate-700 to-slate-800",
    badgeBg: "bg-slate-200",
    badgeText: "text-slate-700",
    dotColor: "bg-slate-400",
    category: "slate",
  };
}

export function formatIST(isoOrDate?: string | Date | null, includeDate = true): string {
  if (!isoOrDate) return "—";
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return String(isoOrDate);

  const options: Intl.DateTimeFormatOptions = includeDate
    ? {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }
    : {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };

  return new Intl.DateTimeFormat("en-IN", options).format(d) + " IST";
}

export function formatISTShortTime(isoOrDate?: string | Date | null): string {
  if (!isoOrDate) return "";
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(d);
}
