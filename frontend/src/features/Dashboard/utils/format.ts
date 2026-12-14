import { DateTool } from "@/core/utils/date";

export const EMPTY = "—";

export const isNum = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

export const formatNumber = (value: number | null | undefined, digits = 2) =>
  isNum(value)
    ? value.toLocaleString("en-US", { maximumFractionDigits: digits })
    : EMPTY;

export const percentOf = (part: number | null | undefined, total: number | null | undefined) =>
  isNum(part) && isNum(total) && total > 0 ? (part / total) * 100 : null;

export const formatDateTime = (value: string | null | undefined) => {
  if (!value) return EMPTY;
  const date = DateTool(value);
  return date.isValid() ? date.format("jYYYY/jMM/jDD - HH:mm:ss") : EMPTY;
};

export const formatTime = (timestampMs: number | null | undefined) =>
  timestampMs ? DateTool(timestampMs).format("HH:mm:ss") : EMPTY;

export const formatAge = (timestampMs: number | null | undefined, now: number) => {
  if (!timestampMs) return EMPTY;
  const seconds = Math.max(0, Math.round((now - timestampMs) / 1000));
  if (seconds < 5) return "لحظاتی پیش";
  if (seconds < 60) return `${seconds} ثانیه پیش`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} دقیقه پیش`;
  return `${Math.floor(minutes / 60)} ساعت پیش`;
};
