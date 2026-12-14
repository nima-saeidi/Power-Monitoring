import type { LoadStatus } from "@/features/Dashboard/hooks/interface";
import type { TelemetrySocketMessage } from "@/features/Dashboard/types/telemetrySocket";
import type { INotification } from "@/features/notifications/interface";
import { useAlertStore } from "../store/alertStore";
import { getAlertPreferences } from "../store/preferencesStore";
import type { AlertEntity, AlertItem, AlertSeverity, SoundKey } from "../types";
import { deduplicator } from "./deduplicator";
import { soundManager } from "./soundManager";

const LOAD_LABEL: Record<LoadStatus, string> = { normal: "عادی", warning: "هشدار", critical: "بحرانی", unknown: "نامشخص" };

let seq = 0;
const newId = () => `a${Date.now().toString(36)}${(seq++).toString(36)}`;

const parseTime = (iso: string | null | undefined) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(t) ? Date.now() : t;
};

const knownNames = new Map<string, string>();

export interface ProcessContext {
  feederName?: (feederId: number) => string | undefined;
}

const entityName = (entity: AlertEntity, ctx: ProcessContext) =>
  knownNames.get(`${entity.type}:${entity.id}`) ?? (entity.type === "feeder" ? ctx.feederName?.(entity.id) : undefined);

const entityLabel = (entity: AlertEntity, name?: string) => {
  const word = entity.type === "feeder" ? "فیدر" : "لینک";
  if (!name) return `${word} #${entity.id}`;
  return name.trim().startsWith(word) ? name.trim() : `${word} ${name.trim()}`;
};

const emit = (
  draft: Omit<AlertItem, "id" | "receivedAt" | "read" | "resolved">,
  opts: { toast?: boolean; sound?: boolean } = {},
) => {
  const prefs = getAlertPreferences();
  const alert: AlertItem = { ...draft, id: newId(), receivedAt: Date.now(), read: false, resolved: false };
  const showToast = (opts.toast ?? true) && prefs.enabled && prefs.toasts;
  const keepInHistory = prefs.history;
  if (!showToast && !keepInHistory) return alert;
  useAlertStore.getState().push(alert, { toast: showToast, keepInHistory });
  if ((opts.sound ?? true) && alert.sound) soundManager.play(alert.sound);
  return alert;
};

const onLoadTransition = (
  entity: AlertEntity,
  from: LoadStatus,
  to: LoadStatus,
  ctx: ProcessContext,
  extra: { loadPercent?: number | null; occurredAt: number },
) => {
  const store = useAlertStore.getState();
  const name = entityName(entity, ctx);
  const label = entityLabel(entity, name);
  const pct = extra.loadPercent !== null && extra.loadPercent !== undefined ? ` · بار ${Math.round(extra.loadPercent)}٪` : "";
  store.resolve(entity, ["load"]);

  if (to === "normal") {
    if (!getAlertPreferences().recoveryNotices) return;
    if (!deduplicator.once(`recovery:${entity.type}:${entity.id}`)) return;
    emit({
      kind: "recovery",
      severity: "success",
      category: "بازگشت به وضعیت عادی",
      title: `${label} به وضعیت عادی بازگشت`,
      message: `از ${LOAD_LABEL[from]}${pct}`,
      entity,
      entityName: name,
      occurredAt: extra.occurredAt,
      persisted: false,
      sound: "notification",
    });
    return;
  }

  if (!deduplicator.once(`load:${entity.type}:${entity.id}:${to}`)) return;
  const severity: AlertSeverity = to === "critical" ? "critical" : "warning";
  deduplicator.noteEntityAlert(entity.type, entity.id);
  emit({
    kind: "load",
    severity,
    category: "وضعیت بار",
    title: `${label}: ${LOAD_LABEL[to]}`,
    message: `تغییر وضعیت بار از ${LOAD_LABEL[from]} به ${LOAD_LABEL[to]}${pct}`,
    entity,
    entityName: name,
    occurredAt: extra.occurredAt,
    persisted: false,
    sound: to === "critical" ? "critical" : "warning",
  });
};

export const processTelemetryEvent = (ev: TelemetrySocketMessage, ctx: ProcessContext = {}) => {
  switch (ev.type) {
    case "NEW_TELEMETRY": {
      const { feeder_id, load_status, load_percent, timestamp } = ev.data;
      const entity: AlertEntity = { type: "feeder", id: feeder_id };
      if (deduplicator.markOnline(feeder_id)) {
        useAlertStore.getState().resolve(entity, ["device"]);
        if (getAlertPreferences().recoveryNotices && deduplicator.once(`reconnect:${feeder_id}`)) {
          const name = entityName(entity, ctx);
          emit({
            kind: "recovery",
            severity: "success",
            category: "اتصال مجدد تجهیز",
            title: `ارتباط با ${entityLabel(entity, name)} برقرار شد`,
            message: "دریافت داده از تجهیز از سر گرفته شد",
            entity,
            entityName: name,
            occurredAt: parseTime(timestamp),
            persisted: false,
            sound: "notification",
          });
        }
      }
      const obs = deduplicator.observeLoad("feeder", feeder_id, load_status);
      if (obs.kind === "transition") {
        onLoadTransition(entity, obs.from, obs.to, ctx, { loadPercent: load_percent, occurredAt: parseTime(timestamp) });
      }
      return;
    }

    case "STATUS_CHANGE": {
      const d = ev.data;
      const entity: AlertEntity = { type: d.entity, id: d.id };
      if (d.name) knownNames.set(`${d.entity}:${d.id}`, d.name);
      const obs = deduplicator.observeLoad(d.entity, d.id, d.new_status, d.old_status);
      if (obs.kind === "transition") onLoadTransition(entity, obs.from, obs.to, ctx, { loadPercent: d.load_percent, occurredAt: Date.now() });
      return;
    }

    case "DEVICE_ALERT": {
      const d = ev.data;
      if (!deduplicator.markOffline(d.feeder_id, d.failures_count)) return;
      const entity: AlertEntity = { type: "feeder", id: d.feeder_id };
      const name = entityName(entity, ctx);
      deduplicator.noteEntityAlert("feeder", d.feeder_id);
      emit({
        kind: "device",
        severity: "error",
        category: "قطع ارتباط تجهیز",
        title: `قطع ارتباط با ${entityLabel(entity, name)}`,
        message: [d.error_message, `${d.failures_count} تلاش ناموفق`].filter(Boolean).join(" · "),
        entity,
        entityName: name,
        occurredAt: parseTime(d.timestamp),
        persisted: false,
        sound: "error",
      });
      return;
    }
  }
};

export const notificationSeverity = (n: Pick<INotification, "priority" | "type">): AlertSeverity => {
  if (n.priority === "critical") return "critical";
  if (n.type === "error") return "error";
  if (n.priority === "high" || n.type === "warning" || n.type === "alert") return "warning";
  if (n.type === "success") return "success";
  return "info";
};

const SOUND_FOR: Record<AlertSeverity, SoundKey> = {
  critical: "critical",
  error: "error",
  warning: "warning",
  info: "notification",
  success: "notification",
};

export const processNotification = (n: INotification) => {
  if (!deduplicator.firstNotification(n.id)) return false;
  if (n.is_dismissed) return true;
  const severity = notificationSeverity(n);
  const entity: AlertEntity | undefined =
    (n.source_type === "feeder" || n.source_type === "link") && typeof n.source_id === "number"
      ? { type: n.source_type, id: n.source_id }
      : undefined;
  const echo = !!entity && deduplicator.recentlyAlerted(entity.type, entity.id);
  emit(
    {
      kind: "notification",
      severity,
      category: "اعلان سامانه",
      title: n.title,
      message: n.message,
      entity,
      notificationId: n.id,
      priority: n.priority,
      actionUrl: n.action_url,
      occurredAt: parseTime(n.created_at),
      persisted: true,
      sound: n.priority === "medium" || n.priority === "high" || n.priority === "critical" ? SOUND_FOR[severity] : null,
    },
    { toast: !echo, sound: !echo },
  );
  return true;
};

export const seedFromLiveFeeders = (feeders: { feeder_id: number; load_status: LoadStatus | null }[]) => {
  feeders.forEach((f) => deduplicator.seedLoad("feeder", f.feeder_id, f.load_status));
};

export const resetAlertEngine = () => {
  deduplicator.reset();
  knownNames.clear();
  soundManager.stopAll();
  useAlertStore.getState().reset();
};
