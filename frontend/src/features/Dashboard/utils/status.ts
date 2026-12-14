import type { FeederRole, LoadStatus } from "../hooks/interface";

export const COLORS = {
  normal: "#10b981",
  warning: "#f97316",
  critical: "#ef4444",
  neutral: "#94a3b8",
  consumer: "#3D6DCC",
  producer: "#0d9488",
  voltage: "#7c3aed",
  current: "#f59e0b",
  grid: "#E4EDF8",
  axis: "#6F7FA5",
  track: "#F1F6FB",
} as const;

export const LOAD_STATUSES: LoadStatus[] = ["normal", "warning", "critical", "unknown"];

export const LOAD_STATUS_LABEL: Record<LoadStatus, string> = {
  normal: "عادی",
  warning: "هشدار",
  critical: "بحرانی",
  unknown: "نامشخص",
};

export const LOAD_STATUS_COLOR: Record<LoadStatus, string> = {
  normal: COLORS.normal,
  warning: COLORS.warning,
  critical: COLORS.critical,
  unknown: COLORS.neutral,
};

export const ROLE_LABEL: Record<FeederRole, string> = {
  consumer: "مصرفی",
  producer: "تولیدی",
};

export const ROLE_COLOR: Record<FeederRole, string> = {
  consumer: COLORS.consumer,
  producer: COLORS.producer,
};

export type Tone = "normal" | "warning" | "critical" | "neutral" | "primary" | "teal" | "violet";

export const TONE_CLASS: Record<Tone, { soft: string; text: string; dot: string; bar: string }> = {
  normal: { soft: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500", bar: "bg-emerald-500" },
  warning: { soft: "bg-orange-50", text: "text-orange-600", dot: "bg-orange-500", bar: "bg-orange-500" },
  critical: { soft: "bg-red-50", text: "text-red-600", dot: "bg-red-500", bar: "bg-red-500" },
  neutral: { soft: "bg-secondary-100", text: "text-secondary-700", dot: "bg-secondary-500", bar: "bg-secondary-400" },
  primary: { soft: "bg-primary-50", text: "text-primary-700", dot: "bg-primary", bar: "bg-primary" },
  teal: { soft: "bg-teal-50", text: "text-teal-700", dot: "bg-teal-600", bar: "bg-teal-600" },
  violet: { soft: "bg-violet-50", text: "text-violet-700", dot: "bg-violet-600", bar: "bg-violet-600" },
};

export const LOAD_STATUS_TONE: Record<LoadStatus, Tone> = {
  normal: "normal",
  warning: "warning",
  critical: "critical",
  unknown: "neutral",
};

export const CHART_AXIS_TICK = { fontSize: 11, fill: COLORS.axis };
