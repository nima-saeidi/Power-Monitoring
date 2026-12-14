import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const stack: string[] = [];

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  headerExtra?: ReactNode;
  width?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function Drawer({
  open,
  onClose,
  title,
  subtitle,
  headerExtra,
  width = "max-w-2xl",
  children,
  footer,
}: DrawerProps) {
  const id = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    stack.push(id);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && stack[stack.length - 1] === id) {
        e.stopPropagation();
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const idx = stack.lastIndexOf(id);
      if (idx >= 0) stack.splice(idx, 1);
      if (stack.length === 0) document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, id]);

  if (!open) return null;

  return createPortal(
    <div dir="rtl" className="fixed inset-0 z-[1000] flex justify-end">
      <div className="logs-drawer-backdrop absolute inset-0 bg-secondary-900/30 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        tabIndex={-1}
        className={`logs-drawer-panel relative flex h-full w-full ${width} flex-col bg-white shadow-2xl outline-none`}
      >
        <header className="flex items-start justify-between gap-3 border-b border-secondary-200/70 px-5 py-4">
          <div className="min-w-0">
            <h2 id={`${id}-title`} className="text-base font-bold text-secondary-900">
              {title}
            </h2>
            {subtitle && <div className="mt-1 text-xs text-secondary-600">{subtitle}</div>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerExtra}
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-secondary-600 ring-1 ring-secondary-200 transition hover:bg-secondary-100 hover:text-secondary-900"
            >
              <X size={18} />
            </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="border-t border-secondary-200/70 px-5 py-3">{footer}</footer>}
      </div>
      <style>{`
        @keyframes logsDrawerIn { from { transform: translateX(-24px); opacity: 0 } to { transform: none; opacity: 1 } }
        @keyframes logsFadeIn { from { opacity: 0 } to { opacity: 1 } }
        .logs-drawer-panel { animation: logsDrawerIn 180ms ease-out }
        .logs-drawer-backdrop { animation: logsFadeIn 150ms ease-out }
        @media (prefers-reduced-motion: reduce) { .logs-drawer-panel, .logs-drawer-backdrop { animation: none } }
      `}</style>
    </div>,
    document.body,
  );
}

export function DetailGrid({ items }: { items: { label: string; value: ReactNode; full?: boolean }[] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className={`min-w-0 ${item.full ? "sm:col-span-2" : ""}`}>
          <dt className="text-[11px] font-medium text-secondary-500">{item.label}</dt>
          <dd className="mt-1 break-words text-sm text-secondary-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DrawerSection({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="mt-6 first:mt-0">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-[13px] font-bold text-secondary-900">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}
