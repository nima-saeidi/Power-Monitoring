import { DateTool } from "@/core/utils/date";

export const EMPTY = "—";

export const isNum = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

export const formatNumber = (value: number | null | undefined, digits = 0) =>
  isNum(value) ? value.toLocaleString("en-US", { maximumFractionDigits: digits }) : EMPTY;

export const formatMs = (value: number | null | undefined) => (isNum(value) ? `${formatNumber(value, 1)} ms` : EMPTY);

const parse = (value: string | null | undefined) => {
  if (!value) return null;
  const date = DateTool(value);
  return date.isValid() ? date : null;
};

export const formatDateTime = (value: string | null | undefined) =>
  parse(value)?.format("jYYYY/jMM/jDD  HH:mm:ss") ?? EMPTY;

export const formatDate = (value: string | null | undefined) => parse(value)?.format("jYYYY/jMM/jDD") ?? EMPTY;

export const formatTimeOfDay = (value: string | number | null | undefined) =>
  value ? DateTool(value).format("HH:mm:ss") : EMPTY;

export const toEpoch = (value: string | null | undefined) => parse(value)?.valueOf() ?? 0;

export const formatRelative = (value: string | null | undefined, now = Date.now()) => {
  const date = parse(value);
  if (!date) return EMPTY;
  const seconds = Math.round((now - date.valueOf()) / 1000);
  if (seconds < 0) return "لحظاتی پیش";
  if (seconds < 60) return "لحظاتی پیش";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} دقیقه پیش`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ساعت پیش`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} روز پیش`;
  return formatDate(value);
};

export const humanize = (value: string | null | undefined) =>
  value ? value.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim() : EMPTY;

export const previewObject = (value: unknown, maxEntries = 2) => {
  if (value === null || value === undefined) return EMPTY;
  if (typeof value !== "object") return String(value);
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) return "{}";
  const shown = entries.slice(0, maxEntries).map(([k, v]) => {
    const text = v !== null && typeof v === "object" ? (Array.isArray(v) ? `[${v.length}]` : "{…}") : String(v);
    return `${k}: ${text.length > 32 ? `${text.slice(0, 32)}…` : text}`;
  });
  return entries.length > maxEntries ? `${shown.join(" · ")} · +${entries.length - maxEntries}` : shown.join(" · ");
};

export const startOfDayIso = (ymd: string | undefined) => {
  if (!ymd) return undefined;
  const d = DateTool(ymd, "YYYY-MM-DD", true);
  return d.isValid() ? d.startOf("day").toISOString() : undefined;
};

export const endOfDayIso = (ymd: string | undefined) => {
  if (!ymd) return undefined;
  const d = DateTool(ymd, "YYYY-MM-DD", true);
  return d.isValid() ? d.endOf("day").toISOString() : undefined;
};
