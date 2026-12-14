import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getDashboardLive, getDashboardSummary } from "../api";
import type { ILiveFeeder } from "../../hooks/interface";

export const LIVE_POLL_INTERVAL_MS = 5_000;
export const LIVE_RECONCILE_INTERVAL_MS = 60_000;

export const DASHBOARD_SUMMARY_KEY = ["dashboard-summary"] as const;
export const DASHBOARD_LIVE_KEY = ["dashboard-live"] as const;

export const useDashboardSummaryQuery = () =>
  useQuery({
    queryKey: DASHBOARD_SUMMARY_KEY,
    queryFn: getDashboardSummary,
    refetchInterval: 30_000,
  });

const ts = (iso: string | null | undefined) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(t) ? -Infinity : t;
};

const keepNewerMeasurements = (fresh: ILiveFeeder[], cached: ILiveFeeder[] | undefined) => {
  if (!cached?.length) return fresh;
  const byId = new Map(cached.map((f) => [f.feeder_id, f]));
  return fresh.map((f) => {
    const prev = byId.get(f.feeder_id);
    if (!prev?.latest || ts(prev.latest.timestamp) <= ts(f.latest?.timestamp)) return f;
    return { ...f, latest: prev.latest, load_status: prev.load_status, is_online: prev.is_online };
  });
};

export const useDashboardLiveQuery = (realtime = false) => {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: DASHBOARD_LIVE_KEY,
    queryFn: async () =>
      keepNewerMeasurements(await getDashboardLive(), queryClient.getQueryData<ILiveFeeder[]>(DASHBOARD_LIVE_KEY)),
    refetchInterval: realtime ? LIVE_RECONCILE_INTERVAL_MS : LIVE_POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
};
