import type { ReactNode } from "react";
import { AlertTriangle, BellRing, CircleCheck, Info, OctagonAlert } from "lucide-react";
import type { NotificationType } from "../interface";
import { styleOfPriority, labelOfPriority } from "../utils/presentation";

const typeIconClass: Record<NotificationType, string> = {
  info: "bg-sky-50 text-sky-600",
  warning: "bg-amber-50 text-amber-600",
  error: "bg-rose-50 text-rose-600",
  success: "bg-emerald-50 text-emerald-600",
  alert: "bg-orange-50 text-orange-600",
};

const typeIcon: Record<NotificationType, (size: number) => ReactNode> = {
  info: (s) => <Info size={s} />,
  warning: (s) => <AlertTriangle size={s} />,
  error: (s) => <OctagonAlert size={s} />,
  success: (s) => <CircleCheck size={s} />,
  alert: (s) => <BellRing size={s} />,
};

export function NotificationTypeIcon({ type, size = 16, className = "h-8 w-8" }: { type: string; size?: number; className?: string }) {
  const known = type in typeIcon;
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-lg ${known ? typeIconClass[type as NotificationType] : "bg-gray-100 text-gray-600"} ${className}`}
      aria-hidden
    >
      {known ? typeIcon[type as NotificationType](size) : <Info size={size} />}
    </span>
  );
}

export function PriorityPill({ priority }: { priority: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs ring-1 ring-inset ${styleOfPriority(priority)}`}>
      اولویت {labelOfPriority(priority)}
    </span>
  );
}

