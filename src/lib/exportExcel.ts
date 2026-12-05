import * as XLSX from "xlsx";
import { ActiveFault, PneumaticReading } from "@/types/pneumatic";
import { formatIST } from "./constants";

export function exportLogHistoryExcel(
  rows: PneumaticReading[],
  format: "xlsx" | "csv" = "xlsx"
): void {
  const data = rows.map((r, idx) => ({
    SR: idx + 1,
    TIMESTAMP: formatIST(r.timestamp),
    "DEVICE ID": r.deviceId,
    TRAIN: r.trainNo,
    LOCATION: r.location,
    BP: r.bp.toFixed(2),
    FP: r.fp.toFixed(2),
    CR: r.cr.toFixed(2),
    BC: r.bc.toFixed(2),
    STATUS: r.status,
    APPLIED: r.appliedTime ? formatIST(r.appliedTime) : "—",
    RELEASED: r.releasedTime ? formatIST(r.releasedTime) : "—",
    DURATION: r.duration || "—",
    "BRAKE FAULT": r.brakeFault || "NONE",
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Log History");
  const dateTag = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(
    workbook,
    `pneumatic-log-history-${dateTag}.${format}`,
    { bookType: format }
  );
}

export function exportActiveFaultsExcel(
  rows: ActiveFault[],
  format: "xlsx" | "csv" = "xlsx"
): void {
  const data = rows.map((r, idx) => ({
    SR: idx + 1,
    TIMESTAMP: formatIST(r.timestamp),
    "DEVICE ID": r.deviceId,
    "COACH NO": r.coachNo,
    "FAULT NAME": r.faultName,
    "EVENT MESSAGE": r.message,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Active Faults");
  const dateTag = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(
    workbook,
    `pneumatic-active-faults-${dateTag}.${format}`,
    { bookType: format }
  );
}
