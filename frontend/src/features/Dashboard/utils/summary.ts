import type { IDashboardAlert, IDashboardSummaryAlert } from "../hooks/interface";
import { DateTool } from "@/core/utils/date";

const severityOf = (alert: IDashboardSummaryAlert): IDashboardAlert["severity"] => {
  const raw = String(alert.severity ?? alert.level ?? alert.type ?? "").toLowerCase();
  if (["critical", "danger", "error", "high"].includes(raw)) return "critical";
  if (["warning", "medium"].includes(raw)) return "warning";
  return "info";
};

const timeOf = (createdAt?: string) => {
  if (!createdAt) return "";
  const date = DateTool(createdAt);
  return date.isValid() ? date.format("HH:mm") : "";
};

export const normalizeAlerts = (alerts: IDashboardSummaryAlert[] = []): IDashboardAlert[] =>
  alerts.map((alert, index) => ({
    id: alert.id ?? index,
    title: alert.title ?? alert.message ?? "هشدار",
    description: alert.title && alert.message ? alert.message : undefined,
    time: timeOf(alert.created_at),
    severity: severityOf(alert),
  }));

export const countBySeverity = (alerts: IDashboardAlert[]) =>
  alerts.reduce(
    (acc, alert) => ({ ...acc, [alert.severity]: acc[alert.severity] + 1 }),
    { critical: 0, warning: 0, info: 0 } as Record<IDashboardAlert["severity"], number>,
  );
