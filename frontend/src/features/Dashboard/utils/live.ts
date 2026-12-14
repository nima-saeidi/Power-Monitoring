import type { FeederRole, ILiveFeeder, LoadStatus } from "../hooks/interface";
import { isNum } from "./format";

export const getRole = (feeder: ILiveFeeder): FeederRole | null =>
  feeder.role ?? feeder.latest?.role ?? null;

export const getLoadStatus = (feeder: ILiveFeeder): LoadStatus =>
  feeder.load_status ?? "unknown";

export const hasFreshMeasurement = (feeder: ILiveFeeder) =>
  !!feeder.latest && !feeder.latest.stale;

export interface ILiveStats {
  total: number;
  online: number;
  offline: number;
  consumptionKw: number;
  productionKw: number;
  freshConsumers: number;
  freshProducers: number;
  staleCount: number;
  noDataCount: number;
}

export const computeLiveStats = (feeders: ILiveFeeder[]): ILiveStats => {
  const stats: ILiveStats = {
    total: feeders.length,
    online: 0,
    offline: 0,
    consumptionKw: 0,
    productionKw: 0,
    freshConsumers: 0,
    freshProducers: 0,
    staleCount: 0,
    noDataCount: 0,
  };

  for (const feeder of feeders) {
    if (feeder.is_online) stats.online += 1;
    else stats.offline += 1;

    if (!feeder.latest) {
      stats.noDataCount += 1;
      continue;
    }
    if (feeder.latest.stale) {
      stats.staleCount += 1;
      continue;
    }

    const power = feeder.latest.active_power;
    if (!isNum(power)) continue;

    const role = getRole(feeder);
    if (role === "consumer") {
      stats.consumptionKw += power;
      stats.freshConsumers += 1;
    } else if (role === "producer") {
      stats.productionKw += power;
      stats.freshProducers += 1;
    }
  }

  return stats;
};

export type RoleFilter = "all" | FeederRole;
export type OnlineFilter = "all" | "online" | "offline";
export type LoadFilter = "all" | Exclude<LoadStatus, "unknown">;

export interface ILiveFilters {
  search: string;
  role: RoleFilter;
  online: OnlineFilter;
  load: LoadFilter;
}

export const filterFeeders = (feeders: ILiveFeeder[], filters: ILiveFilters) => {
  const term = filters.search.trim().toLowerCase();

  return feeders.filter((feeder) => {
    if (term) {
      const haystack = `${feeder.name ?? ""} ${feeder.post_name ?? ""}`.toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    if (filters.role !== "all" && getRole(feeder) !== filters.role) return false;
    if (filters.online === "online" && !feeder.is_online) return false;
    if (filters.online === "offline" && feeder.is_online) return false;
    if (filters.load !== "all" && getLoadStatus(feeder) !== filters.load) return false;
    return true;
  });
};

export type SortKey =
  | "name"
  | "post_name"
  | "role"
  | "is_online"
  | "load_status"
  | "active_power"
  | "reactive_power"
  | "voltage"
  | "current"
  | "power_factor"
  | "load_percent"
  | "timestamp";

export interface ISort {
  key: SortKey;
  direction: "asc" | "desc";
}

const LOAD_RANK: Record<LoadStatus, number> = {
  normal: 0,
  warning: 1,
  critical: 2,
  unknown: -1,
};

const sortValue = (feeder: ILiveFeeder, key: SortKey): string | number | null => {
  const latest = feeder.latest;
  switch (key) {
    case "name":
      return feeder.name ?? null;
    case "post_name":
      return feeder.post_name ?? null;
    case "role":
      return getRole(feeder);
    case "is_online":
      return feeder.is_online ? 1 : 0;
    case "load_status":
      return LOAD_RANK[getLoadStatus(feeder)];
    case "timestamp": {
      const t = latest?.timestamp ? Date.parse(latest.timestamp) : NaN;
      return Number.isNaN(t) ? null : t;
    }
    default: {
      const value = latest?.[key];
      return isNum(value) ? value : null;
    }
  }
};

export const sortFeeders = (feeders: ILiveFeeder[], sort: ISort) => {
  const factor = sort.direction === "asc" ? 1 : -1;

  return [...feeders].sort((a, b) => {
    const va = sortValue(a, sort.key);
    const vb = sortValue(b, sort.key);
    if (va === null && vb === null) return 0;
    if (va === null) return 1;
    if (vb === null) return -1;
    if (typeof va === "number" && typeof vb === "number") return (va - vb) * factor;
    return String(va).localeCompare(String(vb), "fa") * factor;
  });
};

type MeasurementKey = "active_power" | "load_percent" | "voltage" | "current";

export const hasMeasurement = (feeders: ILiveFeeder[], ...keys: MeasurementKey[]) =>
  feeders.some((f) => keys.some((k) => isNum(f.latest?.[k])));
