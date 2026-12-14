import { entityPath } from "@/core/routes/appPathGuard";
import { resolveActionUrl } from "@/features/notifications/utils/presentation";
import type { AlertItem, AlertSeverity } from "./types";
import type { ToastDuration } from "./store/preferencesStore";

export const SEVERITY_LABEL: Record<AlertSeverity, string> = {
  critical: "بحرانی",
  error: "خطا",
  warning: "هشدار",
  info: "اطلاع",
  success: "عادی",
};

export const SEVERITY_STYLE: Record<AlertSeverity, { accent: string; soft: string; text: string; ring: string }> = {
  critical: { accent: "bg-red-600", soft: "bg-red-50", text: "text-red-700", ring: "ring-red-200" },
  error: { accent: "bg-red-500", soft: "bg-red-50", text: "text-red-600", ring: "ring-red-200" },
  warning: { accent: "bg-orange-500", soft: "bg-orange-50", text: "text-orange-700", ring: "ring-orange-200" },
  info: { accent: "bg-blue-500", soft: "bg-blue-50", text: "text-blue-700", ring: "ring-blue-200" },
  success: { accent: "bg-emerald-500", soft: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-200" },
};

export const SOURCE_LABEL: Record<AlertItem["kind"], string> = {
  device: "تجهیزات",
  load: "وضعیت بار",
  recovery: "بازیابی",
  notification: "اعلان سامانه",
};

const BASE_DURATION_MS: Record<AlertSeverity, number> = {
  info: 5_000,
  success: 5_000,
  warning: 8_000,
  error: 10_000,
  critical: 15_000,
};
const SCALE: Record<ToastDuration, number> = { short: 0.6, normal: 1, long: 1.6 };

export const toastDuration = (severity: AlertSeverity, duration: ToastDuration, persistentCritical: boolean) =>
  severity === "critical" && persistentCritical ? null : Math.round(BASE_DURATION_MS[severity] * SCALE[duration]);

export const alertTarget = (a: AlertItem): { internal: string } | { external: string } | null => {
  const action = resolveActionUrl(a.actionUrl);
  if (action) return action;
  const path = a.entity ? entityPath(a.entity.type, a.entity.id) : null;
  return path ? { internal: path } : null;
};
