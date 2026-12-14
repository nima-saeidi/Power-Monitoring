import { create } from "zustand";
import type { AlertEntity, AlertItem } from "../types";

const HISTORY_LIMIT = 200;
const TOAST_LIMIT = 30;

export interface ToastEntry {
  alertId: string;
  createdAt: number;
}

interface AlertState {
  history: AlertItem[];
  toasts: ToastEntry[];
  audioReady: boolean;

  push: (alert: AlertItem, opts: { toast: boolean; keepInHistory: boolean }) => void;
  dismissToast: (alertId: string) => void;
  dismissAllToasts: () => void;
  markRead: (alertId: string) => void;
  markAllRead: () => void;
  resolve: (entity: AlertEntity, kinds: AlertItem["kind"][]) => void;
  clearHistory: () => void;
  setAudioReady: (ready: boolean) => void;
  reset: () => void;
}

const sameEntity = (a?: AlertEntity, b?: AlertEntity) => !!a && !!b && a.type === b.type && a.id === b.id;

export const useAlertStore = create<AlertState>()((set) => ({
  history: [],
  toasts: [],
  audioReady: false,

  push: (alert, { toast, keepInHistory }) =>
    set((s) => ({
      history: [{ ...alert, hiddenFromHistory: !keepInHistory }, ...s.history].slice(0, HISTORY_LIMIT),
      toasts: toast ? [{ alertId: alert.id, createdAt: Date.now() }, ...s.toasts].slice(0, TOAST_LIMIT) : s.toasts,
    })),

  dismissToast: (alertId) => set((s) => ({ toasts: s.toasts.filter((t) => t.alertId !== alertId) })),
  dismissAllToasts: () => set({ toasts: [] }),

  markRead: (alertId) =>
    set((s) => ({ history: s.history.map((a) => (a.id === alertId && !a.read ? { ...a, read: true } : a)) })),
  markAllRead: () => set((s) => ({ history: s.history.map((a) => (a.read ? a : { ...a, read: true })) })),

  resolve: (entity, kinds) =>
    set((s) => {
      const resolvedIds = new Set<string>();
      const history = s.history.map((a) => {
        if (a.resolved || !kinds.includes(a.kind) || !sameEntity(a.entity, entity)) return a;
        resolvedIds.add(a.id);
        return { ...a, resolved: true };
      });
      if (resolvedIds.size === 0) return s;
      return { history, toasts: s.toasts.filter((t) => !resolvedIds.has(t.alertId)) };
    }),

  clearHistory: () => set((s) => ({ history: s.history.filter((a) => s.toasts.some((t) => t.alertId === a.id)) })),
  setAudioReady: (audioReady) => set({ audioReady }),
  reset: () => set({ history: [], toasts: [] }),
}));

export const isVisibleInHistory = (a: AlertItem) => !a.hiddenFromHistory;
