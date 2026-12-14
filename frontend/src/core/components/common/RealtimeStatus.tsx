import { useEffect, useState } from "react";
import type { SocketStatus } from "@/core/lib/websocket/ManagedSocket";
import { useChannelState, type RealtimeChannel } from "@/zustand/store/realtimeStore";
import { DateTool } from "@/core/utils/date";

const STATUS: Record<SocketStatus, { label: string; dot: string; text: string; pulse?: boolean }> = {
  idle: { label: "در انتظار اتصال", dot: "bg-secondary-400", text: "text-secondary-600" },
  connecting: { label: "در حال اتصال", dot: "bg-primary", text: "text-primary-700", pulse: true },
  connected: { label: "متصل", dot: "bg-emerald-500", text: "text-emerald-700", pulse: true },
  reconnecting: { label: "اتصال مجدد", dot: "bg-orange-500", text: "text-orange-600", pulse: true },
  disconnected: { label: "قطع", dot: "bg-red-500", text: "text-red-600" },
  auth_error: { label: "خطای احراز هویت", dot: "bg-red-500", text: "text-red-600" },
};

const age = (at: number, now: number) => {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 5) return "لحظاتی پیش";
  if (s < 60) return `${s} ثانیه پیش`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} دقیقه پیش`;
  return DateTool(at).format("HH:mm");
};

export default function RealtimeStatus({
  channel,
  eventLabel,
  showLastEvent = true,
  className = "",
}: {
  channel: RealtimeChannel;
  eventLabel?: string;
  showLastEvent?: boolean;
  className?: string;
}) {
  const { status, lastEventAt } = useChannelState(channel);
  const s = STATUS[status];
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!showLastEvent || !lastEventAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 5_000);
    return () => window.clearInterval(id);
  }, [showLastEvent, lastEventAt]);

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] ${className}`}
      aria-live="polite"
      title={lastEventAt ? `آخرین رویداد: ${DateTool(lastEventAt).format("jYYYY/jMM/jDD HH:mm:ss")}` : undefined}
    >
      <span className="relative flex h-1.5 w-1.5">
        {s.pulse && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${s.dot}`} />}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${s.dot}`} />
      </span>
      <span className={`font-semibold ${s.text}`}>{s.label}</span>
      {showLastEvent && (
        <span className="text-secondary-500">
          · {eventLabel ?? "آخرین رویداد"}: {lastEventAt ? age(lastEventAt, Math.max(now, lastEventAt)) : "—"}
        </span>
      )}
    </span>
  );
}
