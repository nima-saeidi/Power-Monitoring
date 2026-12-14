import { useCallback, useState } from "react";
import { useChannelState } from "@/zustand/store/realtimeStore";
import {
  LIVE_POLL_INTERVAL_MS,
  LIVE_RECONCILE_INTERVAL_MS,
  useDashboardLiveQuery,
  useDashboardSummaryQuery,
} from "../services/query";

export type FreshnessState = "connecting" | "live" | "delayed" | "disconnected";

const DELAYED_AFTER_MS = LIVE_POLL_INTERVAL_MS * 3;
const DELAYED_AFTER_REALTIME_MS = LIVE_RECONCILE_INTERVAL_MS * 2;

export const getFreshness = (
  live: { hasData: boolean; isError: boolean; updatedAt: number },
  now: number,
  realtime = false,
): FreshnessState => {
  if (!live.hasData) return live.isError ? "disconnected" : "connecting";
  const limit = realtime ? DELAYED_AFTER_REALTIME_MS : DELAYED_AFTER_MS;
  if (live.isError || now - live.updatedAt > limit) return "delayed";
  return "live";
};

export const useDashboardData = () => {
  const realtime = useChannelState("telemetry").status === "connected";

  const summary = useDashboardSummaryQuery();
  const live = useDashboardLiveQuery(realtime);

  const { refetch: refetchSummary } = summary;
  const { refetch: refetchLive } = live;
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshAll = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.allSettled([
        refetchSummary({ cancelRefetch: false }),
        refetchLive({ cancelRefetch: false }),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [refetchSummary, refetchLive]);

  return {
    summary,
    live,
    realtime,
    refreshAll,
    isRefreshing,
  };
};
