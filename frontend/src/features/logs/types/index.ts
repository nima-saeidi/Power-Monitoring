
export type JsonObject = Record<string, unknown>;

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface AuditLog {
  id: number;
  service_name: string | null;
  action: string;
  user_id: number | null;
  details: JsonObject | null;
  created_at: string;
  severity?: string | null;
  success?: boolean | null;
}

export type AuditLogList = PaginatedResponse<AuditLog>;

export const AUDIT_SEVERITY_VALUES = ["debug", "info", "warning", "error", "critical"] as const;

export interface AuditLogFilters {
  user_id?: number;
  action?: string;
  service_name?: string;
  severity?: string;
  success?: boolean;
  start_date?: string;
  end_date?: string;
  page: number;
  page_size: number;
}

export interface AuditLogSearchParams {
  q: string;
  page: number;
  page_size: number;
}

export interface UserActivity {
  user_id: number;
  total_actions: number;
  successful_actions: number;
  failed_actions: number;
  recent_logs: AuditLog[];
  period_days: number;
}

export type AuditFilterMetaRaw = unknown;

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface AuditFilterMeta {
  actions: FilterOption[] | null;
  services: FilterOption[] | null;
  severities: FilterOption[] | null;
  users: FilterOption[] | null;
}

export interface CommandLog {
  id: number;
  user_id: number | null;
  username: string | null;
  ip_address: string | null;
  command_type: string;
  post_id: number | null;
  feeder_id: number | null;
  target: string | null;
  parameters: JsonObject | null;
  modbus_function: number | null;
  register_address: number | null;
  success: boolean;
  response: JsonObject | null;
  response_time_ms: number | null;
  error_message: string | null;
  error_code: string | null;
  timestamp: string;
}

export type CommandLogList = PaginatedResponse<CommandLog>;

export interface CommandLogFilters {
  post_id?: number;
  feeder_id?: number;
  user_id?: number;
  start_date?: string;
  end_date?: string;
  page: number;
  page_size: number;
}

export const FAILED_HOURS_MIN = 1;
export const FAILED_HOURS_MAX = 168;
export const FAILED_HOURS_DEFAULT = 24;

export interface DeviceTestLog {
  id: number;
  timestamp: string;
  tested_by_user_id: number | null;
  post_id: number | null;
  feeder_id: number | null;
  device_name: string | null;
  ip_address: string | null;
  port: number | null;
  test_type: string;
  success: boolean;
  response_time_ms: number | null;
  error_message: string | null;
}

export type DeviceTestLogList = PaginatedResponse<DeviceTestLog>;

export const TEST_LIMIT_MIN = 1;
export const TEST_LIMIT_MAX = 200;
export const TEST_LIMIT_DEFAULT = 50;

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiErrorInfo {
  message: string;
  isValidation: boolean;
  isForbidden: boolean;
  isNetwork: boolean;
  fieldErrors: ApiFieldError[];
}
