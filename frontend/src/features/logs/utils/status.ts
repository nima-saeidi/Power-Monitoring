export type LogTone = "success" | "danger" | "warning" | "info" | "neutral";

export const TONE: Record<LogTone, { soft: string; text: string; dot: string; ring: string; icon: string }> = {
  success: { soft: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500", ring: "ring-emerald-200", icon: "bg-emerald-50 text-emerald-600" },
  danger: { soft: "bg-red-50", text: "text-red-600", dot: "bg-red-500", ring: "ring-red-200", icon: "bg-red-50 text-red-600" },
  warning: { soft: "bg-orange-50", text: "text-orange-600", dot: "bg-orange-500", ring: "ring-orange-200", icon: "bg-orange-50 text-orange-600" },
  info: { soft: "bg-primary-50", text: "text-primary-700", dot: "bg-primary", ring: "ring-primary-200", icon: "bg-primary-50 text-primary" },
  neutral: { soft: "bg-secondary-100", text: "text-secondary-700", dot: "bg-secondary-400", ring: "ring-secondary-200", icon: "bg-secondary-100 text-secondary-700" },
};

export const successTone = (success: boolean | null | undefined): LogTone =>
  success === true ? "success" : success === false ? "danger" : "neutral";

export const successLabel = (success: boolean | null | undefined) =>
  success === true ? "موفق" : success === false ? "ناموفق" : "نامشخص";

const SEVERITY_TONE: Record<string, LogTone> = {
  debug: "neutral",
  info: "info",
  warning: "warning",
  error: "danger",
  critical: "danger",
};

const SEVERITY_LABEL: Record<string, string> = {
  debug: "دیباگ",
  info: "اطلاعات",
  warning: "هشدار",
  error: "خطا",
  critical: "بحرانی",
};

export const severityTone = (severity: string | null | undefined): LogTone =>
  (severity && SEVERITY_TONE[severity.toLowerCase()]) || "neutral";

export const severityLabel = (severity: string | null | undefined) =>
  severity ? (SEVERITY_LABEL[severity.toLowerCase()] ?? severity) : "نامشخص";
