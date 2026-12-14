export interface ISystemSettings {
  id: number;
  critical_threshold: number;
  warning_threshold: number;
  access_token_expire_minutes: number;
  max_login_attempts: number;
  lockout_duration_minutes: number;
  session_timeout_minutes: number;
  polling_interval: number;
  max_telemetry_failures: number;
  modbus_timeout: number;
  modbus_retry_count: number;
  feeder_offline_retry_interval: number;
  notification_retry_attempts: number;
  notification_cooldown_seconds: number;
  report_generation_timeout: number;
  max_export_records: number;
  created_at: string;
  updated_at: string;
}

export type ISystemSettingsUpdate = Omit<
  ISystemSettings,
  "id" | "created_at" | "updated_at"
>;