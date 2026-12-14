import type { ReactNode } from "react";
import { formatNumber } from "../../utils/format";
import { TONE, type LogTone } from "../../utils/status";
import { Skeleton } from "./States";

interface KpiCardProps {
  label: string;
  value: number | null | undefined;
  icon: ReactNode;
  tone?: LogTone;
  caption?: ReactNode;
  isLoading?: boolean;
  isError?: boolean;
  onClick?: () => void;
}

export default function KpiCard({ label, value, icon, tone = "info", caption, isLoading, isError, onClick }: KpiCardProps) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`flex min-w-0 flex-col gap-3 rounded-2xl border border-secondary-200/70 bg-white p-4 text-right shadow-[0_1px_2px_rgba(29,41,92,0.04)] ${
        onClick ? "transition hover:border-primary-200 hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-secondary-600">{label}</span>
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${TONE[tone].icon}`}>{icon}</span>
      </div>
      {isLoading ? (
        <Skeleton className="h-7 w-20" />
      ) : (
        <span className="text-2xl font-bold tabular-nums text-secondary-900" title={isError ? "دریافت داده ناموفق بود" : undefined}>
          {isError ? "—" : formatNumber(value)}
        </span>
      )}
      <span className="min-h-4 text-[11px] leading-4 text-secondary-500">{isError ? "دریافت داده ناموفق بود" : caption}</span>
    </Tag>
  );
}
