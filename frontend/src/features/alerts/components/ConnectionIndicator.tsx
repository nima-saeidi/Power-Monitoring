import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import RealtimeStatus from "@/core/components/common/RealtimeStatus";
import type { SocketStatus } from "@/core/lib/websocket/ManagedSocket";
import { DateTool } from "@/core/utils/date";
import { useChannelState, type RealtimeChannel } from "@/zustand/store/realtimeStore";
import { useAlertStore } from "../store/alertStore";
import { useAlertPreferences } from "../store/preferencesStore";

const DOT: Record<SocketStatus, string> = {
  idle: "bg-secondary-400",
  connecting: "bg-primary animate-pulse",
  connected: "bg-emerald-500",
  reconnecting: "bg-orange-500 animate-pulse",
  disconnected: "bg-red-500",
  auth_error: "bg-red-500",
};

function ChannelDot({ channel, label }: { channel: RealtimeChannel; label: string }) {
  const { status } = useChannelState(channel);
  return (
    <span className="inline-flex items-center gap-1">
      <span className={`h-2 w-2 rounded-full ${DOT[status]}`} aria-hidden />
      <span className="hidden text-[11px] text-gray-600 xl:inline">{label}</span>
    </span>
  );
}

function ChannelRow({ channel, label, eventLabel }: { channel: RealtimeChannel; label: string; eventLabel: string }) {
  const { lastError } = useChannelState(channel);
  return (
    <div className="space-y-1 py-2">
      <p className="text-xs font-bold text-gray-800">{label}</p>
      <RealtimeStatus channel={channel} eventLabel={eventLabel} />
      {lastError && (
        <p className="text-[11px] text-red-600">
          آخرین خطا: {lastError.message}{" "}
          <span dir="ltr" className="tabular-nums text-gray-500">
            ({DateTool(lastError.at).format("HH:mm:ss")})
          </span>
        </p>
      )}
    </div>
  );
}

export default function ConnectionIndicator() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const notif = useChannelState("notifications").status;
  const tel = useChannelState("telemetry").status;
  const audioReady = useAlertStore((s) => s.audioReady);
  const soundOn = useAlertPreferences((s) => s.enabled && s.sound.enabled);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const worst = [notif, tel].includes("auth_error") || [notif, tel].includes("disconnected");
  const summary =
    notif === "connected" && tel === "connected" ? "ارتباط لحظه‌ای برقرار است" : worst ? "مشکل در ارتباط لحظه‌ای" : "در حال برقراری ارتباط";

  return (
    <div ref={ref} className="relative">

      {open && (
        <div
          role="dialog"
          aria-label="وضعیت ارتباط"
          className="absolute left-0 top-full z-[60] mt-2 w-[min(320px,calc(100vw-24px))] divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white px-4 py-1 shadow-xl"
        >
          <ChannelRow channel="notifications" label="اعلان‌ها" eventLabel="آخرین اعلان" />
          <ChannelRow channel="telemetry" label="تلمتری" eventLabel="آخرین تلمتری" />
          <div className="py-2 text-[11px] text-gray-600">
            {!soundOn
              ? "صدای هشدار غیرفعال است."
              : audioReady
                ? "صدای هشدار فعال است."
                : "صدای هشدار پس از اولین کلیک یا فشردن کلید فعال می‌شود (محدودیت مرورگر)."}
          </div>
        </div>
      )}
    </div>
  );
}
