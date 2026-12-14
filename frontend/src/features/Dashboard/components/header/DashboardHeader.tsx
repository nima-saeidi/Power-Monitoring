import { useEffect, useState } from "react";
import { CalendarClock, RefreshCw } from "lucide-react";
import { DateTool } from "@/core/utils/date";
import { getFreshness, type FreshnessState } from "../../hooks/useDashboardData";
import { LIVE_POLL_INTERVAL_MS } from "../../services/query";
import { formatAge, formatTime } from "../../utils/format";
import type { Tone } from "../../utils/status";
import { StatusPill } from "../ui/StatusBadges";
import RealtimeStatus from "@/core/components/common/RealtimeStatus";

const useNow = (intervalMs = 1000) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
};

const FRESHNESS: Record<FreshnessState, { tone: Tone; label: string; hint: string }> = {
  connecting: { tone: "neutral", label: "در حال اتصال", hint: "در انتظار اولین پاسخ سرور" },
  live: { tone: "normal", label: "داده زنده", hint: `به‌روزرسانی خودکار هر ${LIVE_POLL_INTERVAL_MS / 1000} ثانیه` },
  delayed: { tone: "warning", label: "تأخیر در داده", hint: "آخرین داده موفق نمایش داده می‌شود" },
  disconnected: { tone: "critical", label: "قطع ارتباط", hint: "اتصال به سرویس داده برقرار نشد" },
};

const SECTIONS = [
  { id: "overview", label: "شاخص‌های کلیدی" },
  { id: "power", label: "تحلیل توان" },
  { id: "alerts", label: "هشدارها" },
  { id: "health", label: "سلامت شبکه" },
  { id: "feeders", label: "پایش فیدرها" },
] as const;

interface Props {
  live: { hasData: boolean; isError: boolean; updatedAt: number };
  realtime?: boolean;
  summaryUpdatedAt: number;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export default function DashboardHeader({ live, realtime = false, summaryUpdatedAt, isRefreshing, onRefresh }: Props) {
  const now = useNow();
  const state = getFreshness(live, now, realtime);
  const freshness =
    state === "live" && realtime
      ? { ...FRESHNESS.live, hint: "دریافت لحظه‌ای از طریق WebSocket" }
      : FRESHNESS[state];
  const today = DateTool(now);

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <header className="overflow-hidden rounded-2xl border border-secondary-200/70 bg-white shadow-[0_1px_2px_rgba(29,41,92,0.04)]">
      <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">

          <h1 className="mt-1 text-xl font-bold text-secondary-900 sm:text-2xl">داشبورد مدیریت انرژی</h1>
          <p className="mt-1 text-sm text-secondary-600">پایش لحظه‌ای شبکه توزیع برق</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-stretch lg:justify-end">

            <StatusPill tone={freshness.tone} pulse={state === "live"} title={freshness.hint}>
              {freshness.label}
            </StatusPill>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <RefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
            {isRefreshing ? "در حال به‌روزرسانی" : "به‌روزرسانی"}
          </button>
        </div>
      </div>

      <nav aria-label="بخش‌های داشبورد" className="border-t border-secondary-200/70 bg-secondary-100/40 px-3">
        <ul className="flex gap-1 overflow-x-auto py-2">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <button
                type="button"
                onClick={() => scrollTo(section.id)}
                className="whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium text-secondary-700 transition hover:bg-white hover:text-primary hover:shadow-sm"
              >
                {section.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
