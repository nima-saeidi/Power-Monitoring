import type { LoadStatus } from "@/features/Dashboard/hooks/interface";

type EntityKey = `${"feeder" | "link"}:${number}`;

export type LoadObservation =
  | { kind: "none" }
  | { kind: "transition"; from: LoadStatus; to: LoadStatus };

const FINGERPRINT_TTL_MS = 30_000;
const CROSS_SOURCE_WINDOW_MS = 45_000;
const SEEN_NOTIFICATIONS_LIMIT = 500;

class AlertDeduplicator {
  private load = new Map<EntityKey, LoadStatus>();
  private offline = new Map<number, { failures: number }>();
  private fingerprints = new Map<string, number>();
  private entityAlertAt = new Map<EntityKey, number>();
  private seenNotifications = new Set<number>();

  observeLoad(type: "feeder" | "link", id: number, status: LoadStatus | null, explicitFrom?: LoadStatus): LoadObservation {
    if (!status || status === "unknown") return { kind: "none" };
    const key: EntityKey = `${type}:${id}`;
    const prev = this.load.get(key);
    if (prev === status) return { kind: "none" };
    this.load.set(key, status);
    const from = prev ?? explicitFrom;
    if (!from || from === status) return { kind: "none" };
    return { kind: "transition", from, to: status };
  }

  seedLoad(type: "feeder" | "link", id: number, status: LoadStatus | null) {
    const key: EntityKey = `${type}:${id}`;
    if (status && status !== "unknown" && !this.load.has(key)) this.load.set(key, status);
  }

  markOffline(feederId: number, failures: number) {
    const prev = this.offline.get(feederId);
    this.offline.set(feederId, { failures });
    return !prev || failures < prev.failures;
  }

  markOnline(feederId: number) {
    return this.offline.delete(feederId);
  }

  once(fingerprint: string, ttlMs = FINGERPRINT_TTL_MS) {
    const now = Date.now();
    if ((this.fingerprints.get(fingerprint) ?? 0) > now) return false;
    this.fingerprints.set(fingerprint, now + ttlMs);
    if (this.fingerprints.size > 500) {
      for (const [k, exp] of this.fingerprints) if (exp <= now) this.fingerprints.delete(k);
    }
    return true;
  }

  noteEntityAlert(type: "feeder" | "link", id: number) {
    this.entityAlertAt.set(`${type}:${id}`, Date.now());
  }

  recentlyAlerted(type: "feeder" | "link", id: number) {
    return Date.now() - (this.entityAlertAt.get(`${type}:${id}`) ?? 0) < CROSS_SOURCE_WINDOW_MS;
  }

  firstNotification(id: number) {
    if (this.seenNotifications.has(id)) return false;
    this.seenNotifications.add(id);
    if (this.seenNotifications.size > SEEN_NOTIFICATIONS_LIMIT) {
      this.seenNotifications.delete(this.seenNotifications.values().next().value as number);
    }
    return true;
  }

  reset() {
    this.load.clear();
    this.offline.clear();
    this.fingerprints.clear();
    this.entityAlertAt.clear();
    this.seenNotifications.clear();
  }
}

export const deduplicator = new AlertDeduplicator();
