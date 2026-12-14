import { formatNumber } from "./format";

export const LOGS_ROUTES = {
  overview: "/logs",
  audit: "/logs/audit",
  commands: "/logs/commands",
  deviceTests: "/logs/device-tests",
} as const;

export const FAILED_HOUR_OPTIONS = [
  { value: 1, label: "۱ ساعت اخیر" },
  { value: 6, label: "۶ ساعت" },
  { value: 12, label: "۱۲ ساعت" },
  { value: 24, label: "۲۴ ساعت" },
  { value: 48, label: "۴۸ ساعت" },
  { value: 168, label: "۷ روز" },
];

export const hoursLabel = (h: number) => (h === 168 ? "۷ روز اخیر" : `${formatNumber(h)} ساعت اخیر`);
