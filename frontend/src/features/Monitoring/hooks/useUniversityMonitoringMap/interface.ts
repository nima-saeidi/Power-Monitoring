import { Zap } from "lucide-react";

export type MetricKey =
  | "activePower"
  | "reactivePower"
  | "voltage"
  | "current"
  | "powerFactor"
  | "predictedActivePower"
  | "predictedReactivePower";

export type Metric = {
  key: MetricKey;
  label: string;
  unit: string;
  icon: typeof Zap;
};

export type RawRecord = Record<string, any>;

export type MonitoringPost = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  status: "online" | "offline" | "unknown";
  supplySource?: string;
  ip?: string;
  port?: number | string;
  transformer?: string;
  campus?: string;
  unit?: string;
  feeders: RawRecord[];
  raw: RawRecord;
};

export type MonitoringStatus = "all" | "online" | "offline";
