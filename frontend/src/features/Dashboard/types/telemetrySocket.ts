import type { FeederRole, LoadStatus } from "../hooks/interface";

export interface TelemetryData {
  feeder_id: number;
  active_power: number;
  reactive_power: number;
  voltage: number;
  current: number;
  power_factor: number;
  timestamp: string;
  load_status: LoadStatus | null;
  load_percent: number | null;
  role: FeederRole | null;
  post_id: number | null;
}

export interface DeviceAlertData {
  feeder_id: number;
  failures_count: number;
  error_message: string;
  timestamp: string;
}

export interface StatusChangeData {
  entity: "feeder" | "link";
  id: number;
  name: string;
  feeder_id: number;
  old_status: LoadStatus;
  new_status: LoadStatus;
  load_percent: number | null;
  current: number | null;
}

export type TelemetrySocketMessage =
  | { type: "NEW_TELEMETRY"; data: TelemetryData }
  | { type: "DEVICE_ALERT"; data: DeviceAlertData }
  | { type: "STATUS_CHANGE"; data: StatusChangeData };

const LOAD: readonly string[] = ["normal", "warning", "critical", "unknown"];
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const numOrNull = (v: unknown) => (num(v) ? v : null);
const load = (v: unknown): LoadStatus | null => (typeof v === "string" && LOAD.includes(v) ? (v as LoadStatus) : null);

export const parseTelemetryMessage = (raw: unknown): TelemetrySocketMessage | null => {
  if (!isObj(raw) || !isObj(raw.data)) return null;
  const d = raw.data;

  switch (raw.type) {
    case "NEW_TELEMETRY": {
      if (
        !num(d.feeder_id) ||
        !num(d.active_power) ||
        !num(d.reactive_power) ||
        !num(d.voltage) ||
        !num(d.current) ||
        !num(d.power_factor) ||
        typeof d.timestamp !== "string"
      )
        return null;
      return {
        type: "NEW_TELEMETRY",
        data: {
          feeder_id: d.feeder_id,
          active_power: d.active_power,
          reactive_power: d.reactive_power,
          voltage: d.voltage,
          current: d.current,
          power_factor: d.power_factor,
          timestamp: d.timestamp,
          load_status: load(d.load_status),
          load_percent: numOrNull(d.load_percent),
          role: d.role === "consumer" || d.role === "producer" ? d.role : null,
          post_id: numOrNull(d.post_id),
        },
      };
    }
    case "DEVICE_ALERT": {
      if (!num(d.feeder_id) || !num(d.failures_count) || typeof d.timestamp !== "string") return null;
      return {
        type: "DEVICE_ALERT",
        data: {
          feeder_id: d.feeder_id,
          failures_count: d.failures_count,
          error_message: typeof d.error_message === "string" ? d.error_message : "",
          timestamp: d.timestamp,
        },
      };
    }
    case "STATUS_CHANGE": {
      const oldS = load(d.old_status);
      const newS = load(d.new_status);
      if ((d.entity !== "feeder" && d.entity !== "link") || !num(d.id) || !num(d.feeder_id) || !oldS || !newS) return null;
      return {
        type: "STATUS_CHANGE",
        data: {
          entity: d.entity,
          id: d.id,
          name: typeof d.name === "string" ? d.name : "",
          feeder_id: d.feeder_id,
          old_status: oldS,
          new_status: newS,
          load_percent: numOrNull(d.load_percent),
          current: numOrNull(d.current),
        },
      };
    }
    default:
      return null;
  }
};
