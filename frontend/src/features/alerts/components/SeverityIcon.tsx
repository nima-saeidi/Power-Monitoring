import { CircleCheck, CircleX, Info, OctagonAlert, TriangleAlert } from "lucide-react";
import type { AlertSeverity } from "../types";
import { SEVERITY_LABEL, SEVERITY_STYLE } from "../presentation";

const ICONS = { critical: OctagonAlert, error: CircleX, warning: TriangleAlert, info: Info, success: CircleCheck };

export function SeverityIcon({ severity, size = 18, className = "h-9 w-9" }: { severity: AlertSeverity; size?: number; className?: string }) {
  const Icon = ICONS[severity];
  const s = SEVERITY_STYLE[severity];
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-xl ${s.soft} ${s.text} ${className}`} aria-hidden>
      <Icon size={size} />
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  const s = SEVERITY_STYLE[severity];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset ${s.soft} ${s.text} ${s.ring}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.accent}`} aria-hidden />
      {SEVERITY_LABEL[severity]}
    </span>
  );
}
