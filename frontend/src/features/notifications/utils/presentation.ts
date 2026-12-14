import { isKnownAppPath } from "@/core/routes/appPathGuard";
import type { colorType } from "@/core/types/types";
import type { NotificationPriority, NotificationType } from "../interface";

export const NOTIFICATION_TYPES: NotificationType[] = ["info", "warning", "error", "success", "alert"];
export const NOTIFICATION_PRIORITIES: NotificationPriority[] = ["low", "medium", "high", "critical"];

export const typeLabels: Record<NotificationType, string> = {
  info: "اطلاع‌رسانی",
  warning: "هشدار",
  error: "خطا",
  success: "موفقیت",
  alert: "اعلان فوری",
};

export const priorityLabels: Record<NotificationPriority, string> = {
  low: "کم",
  medium: "متوسط",
  high: "زیاد",
  critical: "بحرانی",
};

export const typeStyles: Record<NotificationType, string> = {
  info: "bg-sky-50 text-sky-700 ring-sky-200",
  warning: "bg-amber-50 text-amber-800 ring-amber-200",
  error: "bg-rose-50 text-rose-700 ring-rose-200",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  alert: "bg-orange-50 text-orange-800 ring-orange-200",
};

export const priorityStyles: Record<NotificationPriority, string> = {
  low: "bg-gray-100 text-gray-700 ring-gray-200",
  medium: "bg-blue-50 text-blue-700 ring-blue-200",
  high: "bg-orange-50 text-orange-700 ring-orange-200",
  critical: "bg-red-50 text-red-700 ring-red-200",
};

export const priorityToastColor: Record<NotificationPriority, colorType> = {
  low: "default",
  medium: "primary",
  high: "warning",
  critical: "danger",
};

export const labelOfType = (t: string) => typeLabels[t as NotificationType] ?? t;
export const labelOfPriority = (p: string) => priorityLabels[p as NotificationPriority] ?? p;
export const styleOfType = (t: string) => typeStyles[t as NotificationType] ?? "bg-gray-100 text-gray-700 ring-gray-200";
export const styleOfPriority = (p: string) => priorityStyles[p as NotificationPriority] ?? priorityStyles.low;
export const toastColorOfPriority = (p: string): colorType => priorityToastColor[p as NotificationPriority] ?? "default";

const backendOrigin = () => {
  try {
    return new URL(window.CONFIG?.BASE_URL ?? "", window.location.origin).origin;
  } catch {
    return null;
  }
};

export const resolveActionUrl = (raw: string | null | undefined): { internal: string } | { external: string } | null => {
  if (!raw) return null;
  const value = raw.trim();
  try {
    if (value.startsWith("/") && !value.startsWith("//")) return isKnownAppPath(value) ? { internal: value } : null;
    const url = new URL(value);
    if (url.origin === window.location.origin) {
      const internal = `${url.pathname}${url.search}${url.hash}`;
      return isKnownAppPath(internal) ? { internal } : null;
    }
    if ((url.protocol === "http:" || url.protocol === "https:") && url.origin === backendOrigin()) {
      return { external: url.toString() };
    }
  } catch {
  }
  return null;
};
