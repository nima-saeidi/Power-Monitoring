import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ToastPosition = "top-right" | "top-left" | "bottom-right" | "bottom-left" | "top-center";
export type ToastDuration = "short" | "normal" | "long";

export interface AlertPreferences {
  enabled: boolean;
  toasts: boolean;
  history: boolean;
  recoveryNotices: boolean;
  sound: {
    enabled: boolean;
    volume: number;
    critical: boolean;
    error: boolean;
    warning: boolean;
    info: boolean;
  };
  display: {
    position: ToastPosition;
    duration: ToastDuration;
    maxVisible: number;
    persistentCritical: boolean;
  };
}

export const DEFAULT_PREFERENCES: AlertPreferences = {
  enabled: true,
  toasts: true,
  history: true,
  recoveryNotices: true,
  sound: { enabled: true, volume: 0.7, critical: true, error: true, warning: true, info: false },
  display: { position: "top-right", duration: "normal", maxVisible: 4, persistentCritical: true },
};

interface PreferencesState extends AlertPreferences {
  update: (patch: Partial<Omit<AlertPreferences, "sound" | "display">>) => void;
  updateSound: (patch: Partial<AlertPreferences["sound"]>) => void;
  updateDisplay: (patch: Partial<AlertPreferences["display"]>) => void;
  reset: () => void;
}

export const useAlertPreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES,
      update: (patch) => set(patch),
      updateSound: (patch) => set((s) => ({ sound: { ...s.sound, ...patch } })),
      updateDisplay: (patch) => set((s) => ({ display: { ...s.display, ...patch } })),
      reset: () => set(DEFAULT_PREFERENCES),
    }),
    {
      name: "monitoring-alert-preferences",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ enabled, toasts, history, recoveryNotices, sound, display }) => ({
        enabled,
        toasts,
        history,
        recoveryNotices,
        sound,
        display,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AlertPreferences>;
        return {
          ...current,
          ...p,
          sound: { ...current.sound, ...(p.sound ?? {}) },
          display: { ...current.display, ...(p.display ?? {}) },
        };
      },
    },
  ),
);

export const getAlertPreferences = () => useAlertPreferences.getState();
