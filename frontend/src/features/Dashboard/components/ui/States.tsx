import type { ReactNode } from "react";
import { AlertOctagon, RefreshCw } from "lucide-react";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-secondary-100 ${className}`} />;
}

export function ErrorState({
  title,
  description,
  onRetry,
  isRetrying,
}: {
  title: string;
  description?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-red-50/50 px-6 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-red-600">
        <AlertOctagon size={20} />
      </span>
      <div>
        <p className="text-sm font-bold text-secondary-900">{title}</p>
        {description && <p className="mt-1 text-xs text-secondary-600">{description}</p>}
      </div>
      {onRetry && (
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

export function InlineNotice({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-medium text-orange-700"
    >
      <AlertOctagon size={15} className="shrink-0" />
      {children}
    </div>
  );
}

export function EmptyState({ icon, title, description }: { icon: ReactNode; title: string; description?: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-4 py-8 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        {icon}
      </span>
      <div>
        <p className="text-sm font-bold text-secondary-900">{title}</p>
        {description && <p className="mt-1 text-xs text-secondary-600">{description}</p>}
      </div>
    </div>
  );
}
