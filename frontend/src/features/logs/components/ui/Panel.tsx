import type { ReactNode } from "react";

interface PanelProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

export default function Panel({ title, subtitle, icon, actions, className = "", bodyClassName = "p-5", children }: PanelProps) {
  return (
    <section
      className={`flex min-w-0 flex-col rounded-2xl border border-secondary-200/70 bg-white shadow-[0_1px_2px_rgba(29,41,92,0.04)] ${className}`}
    >
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-secondary-200/60 px-5 py-4">
          <div className="flex min-w-0 items-start gap-3">
            {icon && (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary-100 text-secondary-700">
                {icon}
              </span>
            )}
            <div className="min-w-0">
              {title && <h2 className="text-[15px] font-bold text-secondary-900">{title}</h2>}
              {subtitle && <p className="mt-0.5 text-xs leading-5 text-secondary-600">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={`min-w-0 flex-1 ${bodyClassName}`}>{children}</div>
    </section>
  );
}
