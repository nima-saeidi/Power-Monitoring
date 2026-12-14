import type { ReactNode } from "react";
import { Inbox, OctagonAlert, RefreshCw, ShieldAlert, TriangleAlert } from "lucide-react";
import { fieldLabel, parseApiError } from "../../utils/errors";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-secondary-100 ${className}`} aria-hidden />;
}

export function ApiErrorState({
  error,
  title = "دریافت اطلاعات با خطا مواجه شد",
  onRetry,
  isRetrying,
  compact,
}: {
  error: unknown;
  title?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  compact?: boolean;
}) {
  const info = parseApiError(error);
  const heading = info.isValidation
    ? "پارامترهای درخواست نامعتبر است"
    : info.isForbidden
      ? "دسترسی به این بخش مجاز نیست"
      : title;
  const Icon = info.isForbidden ? ShieldAlert : info.isValidation ? TriangleAlert : OctagonAlert;

  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center gap-3 rounded-2xl border px-6 text-center ${
        info.isValidation ? "border-orange-100 bg-orange-50/50" : "border-red-100 bg-red-50/50"
      } ${compact ? "py-6" : "py-10"}`}
    >
      <span
        className={`flex h-11 w-11 items-center justify-center rounded-full ${
          info.isValidation ? "bg-orange-100 text-orange-600" : "bg-red-100 text-red-600"
        }`}
      >
        <Icon size={20} />
      </span>
      <div>
        <p className="text-sm font-bold text-secondary-900">{heading}</p>
        <p className="mt-1 text-xs text-secondary-600">{info.message}</p>
      </div>
      {info.fieldErrors.length > 0 && (
        <ul className="w-full max-w-md space-y-1 rounded-xl bg-white px-4 py-3 text-right text-xs ring-1 ring-orange-100">
          {info.fieldErrors.map((fe, i) => (
            <li key={`${fe.field}-${i}`} className="flex gap-2">
              <span className="font-semibold text-secondary-900">{fe.field ? fieldLabel(fe.field) : "درخواست"}:</span>
              <span className="text-secondary-700">{fe.message}</span>
            </li>
          ))}
        </ul>
      )}
      {onRetry && !info.isForbidden && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-secondary-800 ring-1 ring-secondary-200 transition hover:ring-primary disabled:opacity-60"
        >
          <RefreshCw size={14} className={isRetrying ? "animate-spin" : ""} />
          تلاش مجدد
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon = <Inbox size={22} />,
  action,
}: {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary-100 text-secondary-600">{icon}</span>
      <div>
        <p className="text-sm font-bold text-secondary-900">{title}</p>
        {description && <p className="mt-1 text-xs text-secondary-600">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function InlineNotice({ children, tone = "warning" }: { children: ReactNode; tone?: "warning" | "info" }) {
  const cls =
    tone === "info"
      ? "border-primary-100 bg-primary-50/60 text-primary-700"
      : "border-orange-200 bg-orange-50 text-orange-700";
  return (
    <div role="status" className={`flex items-start gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${cls}`}>
      <TriangleAlert size={15} className="mt-px shrink-0" />
      <div>{children}</div>
    </div>
  );
}
