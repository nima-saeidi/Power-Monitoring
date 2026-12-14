import type { IDashboardSummary, ILiveFeeder, ILoadStatusCount, LoadStatus } from "../hooks/interface";
import type { DeviceAlertData, StatusChangeData, TelemetryData, TelemetrySocketMessage } from "../types/telemetrySocket";

export interface RealtimeEffects {
  wentOffline: { feeder: ILiveFeeder; alert: DeviceAlertData }[];
  cameOnline: number;
  statusChanges: StatusChangeData[];
  unknownFeeders: number[];
  onlineDelta: number;
}

const time = (iso: string | null | undefined) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(t) ? null : t;
};

const withTelemetry = (f: ILiveFeeder, t: TelemetryData): ILiveFeeder => ({
  ...f,
  is_online: true,
  load_status: t.load_status ?? f.load_status,
  latest: {
    active_power: t.active_power,
    reactive_power: t.reactive_power,
    voltage: t.voltage,
    current: t.current,
    power_factor: t.power_factor,
    timestamp: t.timestamp,
    load_status: t.load_status,
    load_percent: t.load_percent,
    role: t.role ?? f.latest?.role ?? null,
    stale: false,
  },
});

export const applyEvents = (feeders: ILiveFeeder[], events: TelemetrySocketMessage[]) => {
  const index = new Map(feeders.map((f, i) => [f.feeder_id, i] as const));
  const out: { next: ILiveFeeder[] | null } = { next: null };
  const effects: RealtimeEffects = { wentOffline: [], cameOnline: 0, statusChanges: [], unknownFeeders: [], onlineDelta: 0 };
  const write = (i: number, f: ILiveFeeder) => {
    out.next ??= [...feeders];
    out.next[i] = f;
  };
  const read = (i: number) => (out.next ?? feeders)[i];

  for (const ev of events) {
    const i = index.get(ev.data.feeder_id);
    if (ev.type === "STATUS_CHANGE") effects.statusChanges.push(ev.data);
    if (i === undefined) {
      if (ev.type === "NEW_TELEMETRY") effects.unknownFeeders.push(ev.data.feeder_id);
      continue;
    }
    const f = read(i);

    if (ev.type === "NEW_TELEMETRY") {
      const prev = time(f.latest?.timestamp);
      const incoming = time(ev.data.timestamp);
      if (prev !== null && incoming !== null && incoming < prev) continue;
      if (!f.is_online) {
        effects.cameOnline += 1;
        effects.onlineDelta += 1;
      }
      write(i, withTelemetry(f, ev.data));
    } else if (ev.type === "DEVICE_ALERT") {
      if (f.is_online) {
        effects.onlineDelta -= 1;
        effects.wentOffline.push({ feeder: f, alert: ev.data });
      }
      write(i, { ...f, is_online: false });
    } else if (ev.data.entity === "feeder") {
      write(i, {
        ...f,
        load_status: ev.data.new_status,
        latest: f.latest
          ? {
              ...f.latest,
              load_status: ev.data.new_status,
              load_percent: ev.data.load_percent ?? f.latest.load_percent,
              current: ev.data.current ?? f.latest.current,
            }
          : f.latest,
      });
    }
  }

  return { feeders: out.next ?? feeders, changed: out.next !== null, effects };
};

const moveCount = (counts: ILoadStatusCount, from: LoadStatus, to: LoadStatus): ILoadStatusCount =>
  from === to ? counts : { ...counts, [from]: Math.max(0, counts[from] - 1), [to]: counts[to] + 1 };

export const patchSummary = (summary: IDashboardSummary, effects: RealtimeEffects): IDashboardSummary => {
  if (effects.onlineDelta === 0 && effects.statusChanges.length === 0) return summary;
  let feeders = summary.feeders;
  let links = summary.links;
  if (effects.onlineDelta !== 0) {
    const online = Math.min(feeders.total, Math.max(0, feeders.online + effects.onlineDelta));
    feeders = { ...feeders, online, offline: Math.max(0, feeders.offline - (online - feeders.online)) };
  }
  for (const c of effects.statusChanges) {
    if (c.entity === "feeder") feeders = { ...feeders, load_status: moveCount(feeders.load_status, c.old_status, c.new_status) };
    else links = { ...links, load_status: moveCount(links.load_status, c.old_status, c.new_status) };
  }
  return { ...summary, feeders, links };
};
