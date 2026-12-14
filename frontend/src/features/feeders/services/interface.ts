export interface Feeder {
  name: string;
  feeder_type: string;
  max_current: number | null;
  ip_address: string | null;
  port: number | null;
  modbus_address: number | null;
  active_power_register: number | null;
  reactive_power_register: number | null;
  voltage_register: number | null;
  current_register: number | null;
  power_factor_register: number | null;
  predicted_active_power_register: number | null;
  predicted_reactive_power_register: number | null;
  metadata_info: Record<string, unknown> | null;
  is_active: boolean;
  consecutive_failures: number | null;
  id: number;
  post_id: number;
}

export interface FeederPayload {
  name: string;
  feeder_type: string;
  max_current: number | null;
  ip_address: string | null;
  port: number | null;
  active_power_register: number | null;
  reactive_power_register: number | null;
  voltage_register: number | null;
  current_register: number | null;
  power_factor_register: number | null;
  predicted_active_power_register: number | null;
  predicted_reactive_power_register: number | null;
  post_id: number;
}

export interface ActiveFeeder {
  feeder_id: number;
  post_id: number;
  name: string;
  ip_address: string;
  port: number;
  slave_id: number;
  scan_interval: number;
  is_active: boolean;
}

export interface TelemetryQueryParams {
  start?: string;
  stop?: string;
  window?: string;
}

export interface FeederChartData {
  [key: string]: unknown;
}
