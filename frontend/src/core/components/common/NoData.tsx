import type { ReactNode } from "react";
import { Database, Plus } from "lucide-react";
import { Button, Container } from "@/core/components/ui";

export interface NoDataProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
}

export default function NoData({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}: NoDataProps) {
  return (
    <Container className="relative flex min-h-[320px] flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-gray-50 to-white px-6 py-12 text-center">
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary-50" />
      <div className="pointer-events-none absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-primary-50/60" />

      <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary ring-8 ring-primary-50/50">
        {icon ?? <Database size={28} strokeWidth={1.8} />}
      </div>

      <div className="relative max-w-md">
        <h3 className="text-base font-bold text-gray-900 sm:text-lg">{title}</h3>
        {description && (
          <p className="mt-2 text-sm leading-6 text-gray-500">{description}</p>
        )}

        {actionLabel && onAction && (
          <Button className="mt-5" onClick={onAction} startContent={<Plus size={18} />}>
            {actionLabel}
          </Button>
        )}
      </div>
    </Container>
  );
}
