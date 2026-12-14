import { Activity, BatteryCharging, Gauge, Zap } from "lucide-react";

import { Metric, MetricKey, MonitoringPost, RawRecord } from "./interface";

export const METRICS: Metric[] = [
  {
    key: "activePower",
    label: "توان اکتیو",
    unit: "kW",
    icon: Zap,
  },
  {
    key: "reactivePower",
    label: "توان ری راکتیو",
    unit: "kW",
    icon: Activity,
  },
  {
    key: "voltage",
    label: "ولتاژ",
    unit: "V",
    icon: Gauge,
  },
  {
    key: "current",
    label: "جریان",
    unit: "A",
    icon: BatteryCharging,
  },
  {
    key: "powerFactor",
    label: "ضریب توان",
    unit: "PF",
    icon: Gauge,
  },
  {
    key: "predictedActivePower",
    label: "پیش‌بینی توان اکتیو",
    unit: "kW",
    icon: Activity,
  },
  {
    key: "predictedReactivePower",
    label: "پیش‌بینی توان ری راکتیو",
    unit: "kW",
    icon: Activity,
  },
];

export const asRecord = (value: unknown): RawRecord =>
  value && typeof value === "object" ? (value as RawRecord) : {};

export const firstValue = (obj: RawRecord, keys: string[]) => {
  for (const key of keys) {
    const value = obj[key];

    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }

  return undefined;
};

export const toNumber = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const normalized = Number(value.replace(",", "."));

    return Number.isFinite(normalized) ? normalized : undefined;
  }

  return undefined;
};

export const getDynamic = (feeder: RawRecord) =>
  asRecord(
    feeder.dynamic ??
      feeder.dynamic_fields ??
      feeder.dynamicFields ??
      feeder.telemetry ??
      feeder.latest ??
      feeder.latest_data ??
      feeder.latestData ??
      feeder.data,
  );

const METRIC_ALIASES: Record<MetricKey, string[]> = {
  activePower: [
    "activePower",
    "active_power",
    "activePowerValue",
    "active_power_value",
    "active_power_kw",
    "activePowerKw",
    "p",
  ],

  reactivePower: [
    "reactivePower",
    "reactive_power",
    "reactivePowerValue",
    "reactive_power_value",
    "reactive_power_kW",
    "reactivePowerkW",
    "q",
  ],

  voltage: [
    "voltage",
    "voltageValue",
    "voltage_value",
    "voltage_l1",
    "voltageL1",
    "voltage_l2",
    "voltageL2",
    "voltage_l3",
    "voltageL3",
    "avg_voltage",
    "average_voltage",
  ],

  current: [
    "current",
    "currentValue",
    "current_value",
    "current_a",
    "current_l1",
    "currentL1",
    "current_l2",
    "currentL2",
    "current_l3",
    "currentL3",
    "avg_current",
    "average_current",
  ],

  powerFactor: ["powerFactor", "power_factor", "pf"],

  predictedActivePower: [
    "predictedActivePower",
    "predicted_active_power",
    "predictedActivePowerValue",
  ],

  predictedReactivePower: [
    "predictedReactivePower",
    "predicted_reactive_power",
    "predictedReactivePowerValue",
  ],
};

export const parseTelemetryPayload = (payload: unknown): RawRecord => {
  let value: unknown = payload;

  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return {};
    }
  }

  const root = asRecord(value);
  const candidates = [
    root,
    asRecord(root.data),
    asRecord(root.result),
    asRecord(root.latest),
    asRecord(root.latest_data),
    asRecord(root.telemetry),
  ];

  for (const candidate of candidates) {
    if (Object.keys(candidate).length > 0) {
      return candidate;
    }
  }

  return {};
};

export const metricValue = (
  feeder: RawRecord,
  key: MetricKey,
): number | undefined => {
  const dynamic = getDynamic(feeder);
  const aliases = METRIC_ALIASES[key];

  const direct = toNumber(firstValue(feeder, aliases));
  if (direct !== undefined) return direct;

  const nested = toNumber(firstValue(dynamic, aliases));
  if (nested !== undefined) return nested;

  const records = [feeder, dynamic];
  for (const record of records) {
    const list = record.values ?? record.measurements ?? record.metrics;
    if (!Array.isArray(list)) continue;

    for (const item of list) {
      const entry = asRecord(item);
      const name = String(firstValue(entry, ["name", "key", "metric", "field"]) ?? "");
      if (aliases.includes(name)) {
        const value = toNumber(firstValue(entry, ["value", "val"]));
        if (value !== undefined) return value;
      }
    }
  }

  return undefined;
};

export const normalizePosts = (payload: unknown): MonitoringPost[] => {
  const root = asRecord(payload);

  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(root.items)
      ? root.items
      : Array.isArray(root.results)
        ? root.results
        : Array.isArray(root.data)
          ? root.data
          : [];

  return list
    .map((item, index) => {
      const post = asRecord(item);

      const location = asRecord(post.location);

      const coordinates = asRecord(post.coordinates);

      const lat = toNumber(
        firstValue(post, ["latitude", "lat"]) ??
          firstValue(location, ["latitude", "lat"]) ??
          firstValue(coordinates, ["latitude", "lat"]),
      );

      const lng = toNumber(
        firstValue(post, ["longitude", "lng", "lon"]) ??
          firstValue(location, ["longitude", "lng", "lon"]) ??
          firstValue(coordinates, ["longitude", "lng", "lon"]),
      );

      if (lat === undefined || lng === undefined) {
        return null;
      }

      const feedersValue =
        post.feeders ??
        post.feeder ??
        post.feeder_list ??
        post.feederList ??
        [];

      const feeders = Array.isArray(feedersValue)
        ? feedersValue.map(asRecord)
        : [asRecord(feedersValue)].filter(
            (item) => Object.keys(item).length > 0,
          );

      const activeValue = firstValue(post, ["is_active", "isActive", "active"]);

      const status =
        activeValue === false || activeValue === "false"
          ? "offline"
          : activeValue === true || activeValue === "true"
            ? "online"
            : "unknown";

      return {
        id: String(firstValue(post, ["id", "postId", "post_id"]) ?? index + 1),

        name: String(firstValue(post, ["name", "title"]) ?? `پست ${index + 1}`),

        latitude: lat,
        longitude: lng,

        status,

        supplySource: firstValue(post, ["supply_source", "supplySource"]),

        ip: firstValue(post, ["ip_address", "ip", "ipAddress"]),

        port: firstValue(post, ["port"]),

        transformer: firstValue(post, [
          "transformer_specs",
          "transformerSpecs",
        ]),

        campus:
          typeof post.campus === "object"
            ? firstValue(asRecord(post.campus), ["name", "label"])
            : post.campus,

        unit:
          typeof post.unit === "object"
            ? firstValue(asRecord(post.unit), ["name", "label"])
            : post.unit,

        feeders,
        raw: post,
      };
    })
    .filter(Boolean) as MonitoringPost[];
};
