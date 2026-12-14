export interface IDashboardAlert {
  id: number;
  title: string;
  description?: string;
  time: string;
  severity: "critical" | "warning" | "info";
}

export interface ILoadStatusCount {
  normal: number;
  warning: number;
  critical: number;
  unknown: number;
}

export interface IDashboardSummaryAlert {
  id?: number;
  title?: string;
  message?: string;
  type?: string;
  severity?: string;
  level?: string;
  created_at?: string;
  [key: string]: unknown;
}

export interface IDashboardSummary {
  posts: {
    total: number;
    active: number;
    consumer: number;
    producer: number;
  };
  feeders: {
    total: number;
    active: number;
    online: number;
    offline: number;
    load_status: ILoadStatusCount;
  };
  links: {
    total: number;
    load_status: ILoadStatusCount;
  };
  power: {
    consumption_kw: number;
    production_kw: number;
    net_kw: number;
    consumption_kW: number;
    production_kW: number;
    feeders_reporting: number;
  };
  alerts: IDashboardSummaryAlert[];
  unread_notifications: number;
  thresholds: {
    warning_percent: number;
    critical_percent: number;
  };
}

export type FeederRole = "consumer" | "producer";
export type LoadStatus = "normal" | "warning" | "critical" | "unknown";

export interface ILiveMeasurement {
  active_power: number | null;
  reactive_power: number | null;
  voltage: number | null;
  current: number | null;
  power_factor: number | null;
  timestamp: string | null;
  load_status: LoadStatus | null;
  load_percent: number | null;
  role: FeederRole | null;
  stale: boolean;
}

export interface ILiveFeeder {
  feeder_id: number;
  name: string;
  post_id: number;
  post_name: string | null;
  latitude: number | null;
  longitude: number | null;
  role: FeederRole | null;
  is_active: boolean;
  is_online: boolean;
  load_status: LoadStatus | null;
  max_current: number | null;
  latest: ILiveMeasurement | null;
}
