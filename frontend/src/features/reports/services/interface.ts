export interface TelemetryFeeder {
  feeder_id: number;
  post_id: number;
  name: string;
  ip_address: string;
  port: number;
  slave_id: number;
  scan_interval: number;
  is_active: boolean;
  is_online: boolean;
  max_current?: number | null;
  feeder_type?: string;
}

export interface TelemetryQueryParams {
  start?: string;
  stop?: string;
  window?: string;
}

export interface ForecastParams {
  hours?: number;
  history_days?: number;
}

export interface EnergyParams {
  feeder_ids: number[];
  start?: string;
  stop?: string;
  window?: "1h" | "1d" | "1w" | "1mo";
}

export interface ReportOptions {
  fmt: "excel" | "pdf";
  feeder_ids: number[];
  start?: string;
  stop?: string;
  window?: string;
  columns?: string[];
  include_energy?: boolean;
}

export interface ForecastPoint {
  timestamp: string;
  active_power?: number | null;
  reactive_power?: number | null;
}

export interface EnergyRecord {
  feeder_id: number;
  feeder_name?: string | null;
  energy_kwh?: number | null;
  period_start?: string | null;
  period_stop?: string | null;
}

export interface ReportChartSeries {
  name: string;
  data: { x: string | number; y: number }[];
}
