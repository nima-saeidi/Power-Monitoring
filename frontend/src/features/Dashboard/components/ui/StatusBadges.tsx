import type { ReactNode } from "react";
import type { FeederRole, LoadStatus } from "../../hooks/interface";
import {
  LOAD_STATUS_LABEL,
  LOAD_STATUS_TONE,
  ROLE_LABEL,
  TONE_CLASS,
  type Tone,
} from "../../utils/status";

export function StatusPill({
  tone,
  children,
  title,
  pulse,
}: {
  tone: Tone;
  children: ReactNode;
  title?: string;
  pulse?: boolean;
}) {
  const t = TONE_CLASS[tone];
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${t.soft} ${t.text}`}
    >
      <span className="relative flex h-1.5 w-1.5">
        {pulse && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-70 ${t.dot}`} />}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${t.dot}`} />
      </span>
      {children}
    </span>
  );
}

export function OnlineBadge({ isOnline }: { isOnline: boolean }) {
  return <StatusPill tone={isOnline ? "normal" : "neutral"}>{isOnline ? "آنلاین" : "آفلاین"}</StatusPill>;
}

export function LoadStatusBadge({ status }: { status: LoadStatus }) {
  return <StatusPill tone={LOAD_STATUS_TONE[status]}>{LOAD_STATUS_LABEL[status]}</StatusPill>;
}

export function RoleTag({ role }: { role: FeederRole | null }) {
  const cls =
    role === "producer"
      ? "border-teal-200 text-teal-700"
      : role === "consumer"
        ? "border-primary-200 text-primary-700"
        : "border-secondary-200 text-secondary-600";
  return (
    <span className={`inline-flex whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium ${cls}`}>
      {role ? ROLE_LABEL[role] : "نامشخص"}
    </span>
  );
}

export function StaleTag() {
  return (
    <span
      title="این اندازه‌گیری قدیمی است و داده تازه محسوب نمی‌شود"
      className="inline-flex whitespace-nowrap rounded-md bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-orange-600"
    >
      قدیمی
    </span>
  );
}

export function NoDataTag() {
  return (
    <span className="inline-flex whitespace-nowrap rounded-md bg-secondary-100 px-1.5 py-0.5 text-[10px] font-semibold text-secondary-600">
      بدون داده
    </span>
  );
}
