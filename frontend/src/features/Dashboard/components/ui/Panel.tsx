import type { ReactNode } from "react";

interface PanelProps {
  title?: string;
  subtitle?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

export default function Panel({
  title,
  subtitle,
  icon,
  actions,
  className = "",
  bodyClassName = "",
  children,
}: PanelProps) {
  return (
    <div
      className={`flex min-w-0 flex-col rounded-2xl border border-secondary-200/70 bg-white shadow-[0_1px_2px_rgba(29,41,92,0.04)] ${className}`}
    >
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
          <div className="flex min-w-0 items-start gap-3">
            {icon && (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary-100 text-secondary-700">
                {icon}
              </span>
            )}
            <div className="min-w-0">
              {title && <h3 className="text-[15px] font-bold text-secondary-900">{title}</h3>}
              {subtitle && <p className="mt-0.5 text-xs leading-5 text-secondary-600">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={`flex-1 p-5 ${bodyClassName}`}>{children}</div>
    </div>
  );
}

export function DashboardSection({
  id,
  title,
  description,
  aside,
  children,
}: {
  id: string;
  title: string;
  description?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2 px-1">
        <div>
          <h2 id={`${id}-title`} className="text-base font-bold text-secondary-900">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-xs text-secondary-600">{description}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
