import criticalUrl from "@/assets/sounds/critical-alert.wav";
import errorUrl from "@/assets/sounds/error-alert.wav";
import warningUrl from "@/assets/sounds/warning-alert.wav";
import notificationUrl from "@/assets/sounds/notification.wav";
import type { SoundKey } from "../types";
import { getAlertPreferences } from "../store/preferencesStore";
import { useAlertStore } from "../store/alertStore";

const URLS: Record<SoundKey, string> = {
  critical: criticalUrl,
  error: errorUrl,
  warning: warningUrl,
  notification: notificationUrl,
};

const PRIORITY: Record<SoundKey, number> = { critical: 4, error: 3, warning: 2, notification: 1 };
const COOLDOWN_MS: Record<SoundKey, number> = { critical: 2_500, error: 4_000, warning: 5_000, notification: 3_000 };
const PENDING_MAX_AGE_MS = 15_000;

const allowedByPrefs = (key: SoundKey) => {
  const p = getAlertPreferences();
  if (!p.enabled || !p.sound.enabled || p.sound.volume <= 0) return false;
  if (key === "critical") return p.sound.critical;
  if (key === "error") return p.sound.error;
  if (key === "warning") return p.sound.warning;
  return p.sound.info;
};

class NotificationSoundManager {
  private audio = new Map<SoundKey, HTMLAudioElement>();
  private current: SoundKey | null = null;
  private queued: SoundKey | null = null;
  private pending: { key: SoundKey; at: number } | null = null;
  private lastPlayed = new Map<SoundKey, number>();
  private unlocked = false;
  private initialised = false;

  init() {
    if (this.initialised || typeof window === "undefined") return;
    this.initialised = true;
    const unlock = () => {
      this.unlocked = true;
      useAlertStore.getState().setAudioReady(true);
      events.forEach((e) => window.removeEventListener(e, unlock, true));
      (Object.keys(URLS) as SoundKey[]).forEach((k) => this.get(k).load());
      const p = this.pending;
      this.pending = null;
      if (p && Date.now() - p.at < PENDING_MAX_AGE_MS) this.play(p.key);
    };
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, unlock, { capture: true, passive: true }));
  }

  play(key: SoundKey, { test = false }: { test?: boolean } = {}) {
    if (!test && !allowedByPrefs(key)) return;

    if (!this.unlocked) {
      if (!this.pending || PRIORITY[key] > PRIORITY[this.pending.key]) this.pending = { key, at: Date.now() };
      return;
    }

    if (!test) {
      const last = this.lastPlayed.get(key) ?? 0;
      if (Date.now() - last < COOLDOWN_MS[key]) return;
    }

    if (this.current) {
      if (PRIORITY[key] > PRIORITY[this.current]) {
        this.stopCurrent();
      } else {
        if (key !== this.current && (!this.queued || PRIORITY[key] > PRIORITY[this.queued])) this.queued = key;
        return;
      }
    }
    this.start(key);
  }

  stopAll() {
    this.queued = null;
    this.pending = null;
    this.stopCurrent();
  }

  private get(key: SoundKey) {
    let el = this.audio.get(key);
    if (!el) {
      el = new Audio(URLS[key]);
      el.preload = "auto";
      el.addEventListener("ended", () => this.onEnded(key));
      el.addEventListener("error", () => this.onEnded(key));
      this.audio.set(key, el);
    }
    return el;
  }

  private start(key: SoundKey) {
    const el = this.get(key);
    el.volume = Math.min(1, Math.max(0, getAlertPreferences().sound.volume));
    try {
      el.currentTime = 0;
    } catch {
    }
    this.current = key;
    this.lastPlayed.set(key, Date.now());
    const result = el.play();
    if (result && typeof result.catch === "function") {
      result.catch(() => {
        if (this.current === key) this.current = null;
      });
    }
  }

  private stopCurrent() {
    if (!this.current) return;
    const el = this.audio.get(this.current);
    if (el) {
      el.pause();
      try {
        el.currentTime = 0;
      } catch {
      }
    }
    this.current = null;
  }

  private onEnded(key: SoundKey) {
    if (this.current !== key) return;
    this.current = null;
    const next = this.queued;
    this.queued = null;
    if (next) this.play(next);
  }
}

export const soundManager = new NotificationSoundManager();
