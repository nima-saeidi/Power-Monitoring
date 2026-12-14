import { LoaderCircle } from "lucide-react";

interface PageLoaderProps {
  title?: string;
  message?: string;
  className?: string;
  compact?: boolean;
}

export default function PageLoader({
  title = "در حال بارگذاری",
  message = "لطفاً صبر کنید، در حال دریافت اطلاعات هستیم...",
  className = "",
  compact = false,
}: PageLoaderProps) {
  return (
    <div
      dir="rtl"
      role="status"
      aria-live="polite"
      className={`flex w-full items-center justify-center ${
        compact ? "min-h-[260px]" : "min-h-[calc(100vh-180px)]"
      } ${className}`}
    >
      <div className="flex w-full max-w-md flex-col items-center px-6 text-center">
        <div className="relative flex h-20 w-20 items-center justify-center rounded-[24px] border border-primary-100 bg-primary-50 shadow-sm dark:border-primary-900/40 dark:bg-primary-950/30">
          <div className="absolute inset-1 rounded-[20px] border border-primary-100/80 dark:border-primary-900/50" />
          <LoaderCircle
            size={34}
            strokeWidth={1.8}
            className="animate-spin text-primary"
            aria-hidden="true"
          />
        </div>

        <h2 className="mt-6 text-lg font-bold text-slate-800 dark:text-white/90">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-400 dark:text-slate-500">
          {message}
        </p>

        <div className="mt-5 flex items-center gap-1.5" aria-hidden="true">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary [animation-delay:150ms]" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}
