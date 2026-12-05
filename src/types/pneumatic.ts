export interface UserProfile {
  id?: string | number;
  name?: string;
  email?: string;
  mobile?: string;
  division_name?: string;
  role_id?: string | number;
  role_name?: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface CoachDevice {
  deviceId: string;
  coachNo: string;
  trainNo: string;
  location: string;
  divisionName?: string;
  coachType?: string;
}

export type PneumaticStatusType =
  | "NORMAL"
  | "BRAKE APPLIED PROGRESS"
  | "BRAKE RELEASED PROGRESS"
  | "SERVICE"
  | "FULL SERVICE"
  | "LEAKAGE"
  | "EMERGENCY"
  | "EMERGENCY BRAKE"
  | "BB SUSPECTED"
  | "SEVERE BB WARNING"
  | "SYSTEM ISOLATED"
  | "SENSOR OFFLINE"
  | string;

export interface DiagnosticFlags {
  brakeBinding: boolean;
  severeBrakeBinding: boolean;
  crOvercharging: boolean;
  emergencyBrake: boolean;
  dvBcDefect: boolean;
}

export interface PneumaticReading {
  id?: string | number;
  deviceId: string;
  trainNo: string;
  coachNo: string;
  coachType?: string;
  location: string;
  timestamp: string; // ISO string
  bp: number;
  fp: number;
  bc: number;
  cr: number;
  status: PneumaticStatusType;
  appliedTime?: string | null;
  releasedTime?: string | null;
  duration?: string | null;
  brakeFault?: string | null;
  flags: DiagnosticFlags;
}

export interface ActiveFault {
  id: string;
  timestamp: string;
  deviceId: string;
  coachNo: string;
  trainNo?: string;
  location?: string;
  faultName: string;
  message: string;
  severity?: "ALARM" | "WARNING" | "DETECTED";
}

export type TimeframeKey = "1M" | "15M" | "1H" | "24H" | "CUSTOM";
