export type AlertSeverity = "critical" | "error" | "warning" | "info" | "success";

export type AlertKind =
  | "device"
  | "load"
  | "recovery"
  | "notification";

export type SoundKey = "critical" | "error" | "warning" | "notification";

export interface AlertEntity {
  type: "feeder" | "link";
  id: number;
}

export interface AlertItem {
  id: string;
  kind: AlertKind;
  severity: AlertSeverity;
  category: string;
  title: string;
  message: string;
  entity?: AlertEntity;
  entityName?: string;
  notificationId?: number;
  priority?: string;
  actionUrl?: string | null;
  occurredAt: number;
  receivedAt: number;
  read: boolean;
  resolved: boolean;
  persisted: boolean;
  sound: SoundKey | null;
  hiddenFromHistory?: boolean;
}

export const SEVERITY_RANK: Record<AlertSeverity, number> = {
  critical: 4,
  error: 3,
  warning: 2,
  info: 1,
  success: 0,
};
