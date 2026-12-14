import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { X } from "lucide-react";
import { DateTool } from "@/core/utils/date";
import { PriorityPill } from "@/features/notifications/components/NotificationBadges";
import { useAlertStore } from "../store/alertStore";
import { useAlertPreferences, type ToastPosition } from "../store/preferencesStore";
import type { AlertItem } from "../types";
import { alertTarget, SEVERITY_LABEL, SEVERITY_STYLE, toastDuration } from "../presentation";
import { SeverityIcon } from "./SeverityIcon";

const EXIT_MS = 180;

const POSITION: Record<ToastPosition, string> = {
  "top-right": "top-3 sm:top-4 inset-x-3 sm:inset-x-auto sm:right-4 items-stretch sm:items-end",
  "top-left": "top-3 sm:top-4 inset-x-3 sm:inset-x-auto sm:left-4 items-stretch sm:items-start",
  "bottom-right": "bottom-3 sm:bottom-4 inset-x-3 sm:inset-x-auto sm:right-4 items-stretch sm:items-end flex-col-reverse",
  "bottom-left": "bottom-3 sm:bottom-4 inset-x-3 sm:inset-x-auto sm:left-4 items-stretch sm:items-start flex-col-reverse",
  "top-center": "top-3 sm:top-4 inset-x-3 sm:inset-x-0 items-stretch sm:items-center",
};

const ToastItem = memo(function ToastItem({
  alert,
  durationMs,
  fromLeft,
  onDismiss,
  onOpen,
}: {
  alert: AlertItem;
  durationMs: number | null;
  fromLeft: boolean;
  onDismiss: (id: string) => void;
  onOpen: (a: AlertItem) => void;
}) {
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  const remaining = useRef(durationMs);
  const startedAt = useRef(Date.now());
  const s = SEVERITY_STYLE[alert.severity];
  const target = alertTarget(alert);
  const isCritical = alert.severity === "critical";

  const close = useCallback(() => {
    setLeaving(true);
    window.setTimeout(() => onDismiss(alert.id), EXIT_MS);
  }, [alert.id, onDismiss]);

  useEffect(() => {
    if (remaining.current === null || paused || leaving) return;
    startedAt.current = Date.now();
    const id = window.setTimeout(close, remaining.current);
    return () => {
      window.clearTimeout(id);
      if (remaining.current !== null) remaining.current = Math.max(800, remaining.current - (Date.now() - startedAt.current));
    };
  }, [paused, leaving, close]);

  return (
    <div
      role={isCritical || alert.severity === "error" ? "alert" : "status"}
      aria-live={isCritical || alert.severity === "error" ? "assertive" : "polite"}
      dir="rtl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`pointer-events-auto relative w-full overflow-hidden rounded-2xl border bg-white text-right shadow-[0_10px_30px_-10px_rgba(29,41,92,0.35)] sm:w-[380px] ${
        isCritical ? "border-red-300 ring-2 ring-red-200" : "border-secondary-200/80"
      } ${leaving ? "rt-toast-out" : fromLeft ? "rt-toast-in-left" : "rt-toast-in-right"}`}
    >
      <span className={`absolute inset-y-0 right-0 w-1 ${s.accent}`} aria-hidden />
      <div className="flex gap-3 py-3 pe-3 ps-4">
        <SeverityIcon severity={alert.severity} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className={`rounded-full px-2 py-0.5 font-bold ${s.soft} ${s.text}`}>{SEVERITY_LABEL[alert.severity]}</span>
            <span className="font-semibold text-secondary-500">{alert.category}</span>
            {alert.priority && <PriorityPill priority={alert.priority} />}
          </div>
          <p className={`mt-1 text-[13px] font-bold leading-5 ${isCritical ? "text-red-800" : "text-secondary-900"}`}>{alert.title}</p>
          {alert.message && <p className="mt-0.5 line-clamp-3 break-words text-xs leading-5 text-secondary-600">{alert.message}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-secondary-500">
            {alert.entityName && (
              <span className="max-w-[160px] truncate rounded-md border border-secondary-200 px-1.5 py-0.5 font-medium text-secondary-700">
                {alert.entityName}
              </span>
            )}
            <time dir="ltr" className="tabular-nums" dateTime={new Date(alert.occurredAt).toISOString()}>
              {DateTool(alert.occurredAt).format("HH:mm:ss")}
            </time>
            {target && (
              <button
                type="button"
                onClick={() => {
                  onOpen(alert);
                  close();
                }}
                className="ms-auto rounded-lg bg-primary-50 px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary-100"
              >
                مشاهده
              </button>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="بستن اعلان"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-secondary-500 hover:bg-secondary-100 hover:text-secondary-900"
        >
          <X size={15} />
        </button>
      </div>
      {durationMs !== null && !leaving && (
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-secondary-100" aria-hidden>
          <div
            className={`h-full ${s.accent} opacity-60`}
            style={{ animation: `rtToastBar ${durationMs}ms linear forwards`, animationPlayState: paused ? "paused" : "running" }}
          />
        </div>
      )}
    </div>
  );
});

export default function GlobalToastContainer() {
  const navigate = useNavigate();
  const { toasts, history, dismissToast, dismissAllToasts, markRead } = useAlertStore(
    useShallow((s) => ({
      toasts: s.toasts,
      history: s.history,
      dismissToast: s.dismissToast,
      dismissAllToasts: s.dismissAllToasts,
      markRead: s.markRead,
    })),
  );
  const display = useAlertPreferences((s) => s.display);

  const { visible, hidden } = useMemo(() => {
    const byId = new Map(history.map((a) => [a.id, a]));
    const items = toasts.map((t) => byId.get(t.alertId)).filter((a): a is AlertItem => !!a);
    const critical = items.filter((a) => a.severity === "critical");
    const others = items.filter((a) => a.severity !== "critical");
    const max = Math.max(1, display.maxVisible);
    const shown = [...critical, ...others].slice(0, max).sort((a, b) => b.receivedAt - a.receivedAt);
    return { visible: shown, hidden: items.length - shown.length };
  }, [toasts, history, display.maxVisible]);

  const open = useCallback(
    (a: AlertItem) => {
      markRead(a.id);
      const t = alertTarget(a);
      if (!t) return;
      if ("internal" in t) navigate(t.internal);
      else window.open(t.external, "_blank", "noopener,noreferrer");
    },
    [markRead, navigate],
  );

  if (visible.length === 0) return null;
  const fromLeft = display.position.endsWith("left");

  return createPortal(
    <div
      aria-label="اعلان‌های لحظه‌ای"
      className={`pointer-events-none fixed z-[10000] flex flex-col gap-2 ${POSITION[display.position]}`}
    >
      {visible.map((a) => (
        <ToastItem
          key={a.id}
          alert={a}
          fromLeft={fromLeft}
          durationMs={toastDuration(a.severity, display.duration, display.persistentCritical)}
          onDismiss={dismissToast}
          onOpen={open}
        />
      ))}
      {hidden > 0 && (
        <div className="pointer-events-auto flex w-full items-center justify-between gap-2 rounded-xl border border-secondary-200 bg-white/95 px-3 py-2 text-[11px] text-secondary-600 shadow-sm sm:w-[380px]" dir="rtl">
          <span>{hidden.toLocaleString("fa-IR")} اعلان دیگر در صف</span>
          <button type="button" onClick={dismissAllToasts} className="font-semibold text-primary hover:underline">
            بستن همه
          </button>
        </div>
      )}
      <style>{`
        @keyframes rtToastInR { from { opacity: 0; transform: translateX(24px) } to { opacity: 1; transform: none } }
        @keyframes rtToastInL { from { opacity: 0; transform: translateX(-24px) } to { opacity: 1; transform: none } }
        @keyframes rtToastOut { to { opacity: 0; transform: scale(0.97) } }
        @keyframes rtToastBar { from { width: 100% } to { width: 0% } }
        .rt-toast-in-right { animation: rtToastInR 220ms ease-out }
        .rt-toast-in-left { animation: rtToastInL 220ms ease-out }
        .rt-toast-out { animation: rtToastOut ${EXIT_MS}ms ease-in forwards }
        @media (prefers-reduced-motion: reduce) { .rt-toast-in-right, .rt-toast-in-left, .rt-toast-out { animation: none } }
      `}</style>
    </div>,
    document.body,
  );
}
