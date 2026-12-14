import type { ReactNode } from "react";
import { severityLabel, severityTone, successLabel, successTone, TONE, type LogTone } from "../../utils/status";

export function StatusPill({ tone, children, title }: { tone: LogTone; children: ReactNode; title?: string }) {
  const t = TONE[tone];
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${t.soft} ${t.text}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} aria-hidden />
      {children}
    </span>
  );
}

export function SuccessBadge({ success }: { success: boolean | null | undefined }) {
  return <StatusPill tone={successTone(success)}>{successLabel(success)}</StatusPill>;
}

export function SeverityBadge({ severity }: { severity: string | null | undefined }) {
  return <StatusPill tone={severityTone(severity)}>{severityLabel(severity)}</StatusPill>;
}

export function Tag({ children, mono, title }: { children: ReactNode; mono?: boolean; title?: string }) {
  return (
    <span
      title={title}
      dir={mono ? "ltr" : undefined}
      className={`inline-flex max-w-full items-center truncate whitespace-nowrap rounded-md border border-secondary-200 bg-white px-2 py-0.5 text-[11px] font-medium text-secondary-700 ${
        mono ? "font-mono" : ""
      }`}
    >
      {children}
    </span>
  );
}

export function Mono({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span dir="ltr" className={`font-mono text-[12px] tabular-nums text-secondary-800 ${className}`}>
      {children}
    </span>
  );
}
