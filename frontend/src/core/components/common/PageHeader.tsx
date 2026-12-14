import type { ReactNode } from "react";

import { Sparkles } from "lucide-react";

import { Button } from "@/core/components/ui";

type PageHeaderProps = {
  title: string;
  description: string;
  icon: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: ReactNode;
  badgeLabel?: string;
};

export default function PageHeader({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  actionIcon,
  badgeLabel = "مدیریت",
}: PageHeaderProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
      <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-primary-50 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 -bottom-32 h-72 w-72 rounded-full bg-primary-50/60 blur-3xl" />

      <div className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary ring-8 ring-primary-50/40">
            {icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold tracking-tight text-gray-900 sm:text-sm">
                {title}
              </h1>
              <span className="hidden items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary sm:flex">
                <Sparkles size={12} /> {badgeLabel}
              </span>
            </div>
            <p className="mt-2 text-xs text-gray-500">{description}</p>
          </div>
        </div>

        {actionLabel && onAction && (
          <Button
            onClick={onAction}
            startContent={actionIcon}
            className="w-full text-xs rounded-xl px-6 shadow-sm sm:w-auto "
            color="primary"
          >
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
