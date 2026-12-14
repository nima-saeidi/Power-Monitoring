import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { acquireSocket } from "@/core/lib/websocket/registry";
import { getUsableToken, revalidateSession } from "@/core/lib/websocket/session";
import { buildWsUrl, describeClose } from "@/core/lib/websocket/url";
import { useAuthStore } from "@/zustand/store/authStore";
import { useRealtimeStore } from "@/zustand/store/realtimeStore";
import { processTelemetryEvent } from "@/features/alerts/engine/eventProcessor";
import { deduplicator } from "@/features/alerts/engine/deduplicator";
import { DASHBOARD_LIVE_KEY, DASHBOARD_SUMMARY_KEY } from "../services/query";
import { parseTelemetryMessage, type TelemetrySocketMessage } from "../types/telemetrySocket";
import { applyEvents, patchSummary } from "../utils/realtime";
import type { IDashboardSummary, ILiveFeeder } from "./interface";

const FLUSH_MS = 500;
const UNKNOWN_REFETCH_MS = 30_000;

export const useTelemetryWebSocket = ({ feederId }: { feederId?: number } = {}) => {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const hasToken = useAuthStore((s) => !!s.accessToken);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!hasToken || userId === null) return;
    const { setStatus, markEvent, setError } = useRealtimeStore.getState();

    let buffer: TelemetrySocketMessage[] = [];
    let flushTimer: number | null = null;
    let lastUnknownRefetch = 0;

    const liveFeeders = () => queryClient.getQueryData<ILiveFeeder[]>(DASHBOARD_LIVE_KEY);
    const ctx = {
      feederName: (id: number) => liveFeeders()?.find((f) => f.feeder_id === id)?.name,
    };

    const flush = () => {
      flushTimer = null;
      const events = buffer;
      buffer = [];
      const current = liveFeeders();
      if (events.length === 0 || !current) return;
      const { feeders, changed, effects } = applyEvents(current, events);
      if (changed) queryClient.setQueryData(DASHBOARD_LIVE_KEY, feeders);
      queryClient.setQueryData<IDashboardSummary>(DASHBOARD_SUMMARY_KEY, (old) => (old ? patchSummary(old, effects) : old));
      if (effects.unknownFeeders.length && Date.now() - lastUnknownRefetch > UNKNOWN_REFETCH_MS) {
        lastUnknownRefetch = Date.now();
        void queryClient.invalidateQueries({ queryKey: DASHBOARD_LIVE_KEY });
      }
    };

    const onMessage = (raw: unknown) => {
      const msg = parseTelemetryMessage(raw);
      if (!msg) return;
      markEvent("telemetry");
      const known = liveFeeders()?.find((f) => f.feeder_id === msg.data.feeder_id);
      if (known) deduplicator.seedLoad("feeder", known.feeder_id, known.load_status);
      processTelemetryEvent(msg, ctx);
      buffer.push(msg);
      flushTimer ??= window.setTimeout(flush, FLUSH_MS);
    };

    const onOpen = ({ isReconnect }: { isReconnect: boolean }) => {
      setError("telemetry", null);
      if (isReconnect) {
        void queryClient.invalidateQueries({ queryKey: DASHBOARD_LIVE_KEY });
        void queryClient.invalidateQueries({ queryKey: DASHBOARD_SUMMARY_KEY });
      }
    };

    const release = acquireSocket(
      `telemetry:${userId}:${feederId ?? "all"}`,
      () => ({
        buildUrl: () => {
          const token = getUsableToken();
          return token ? buildWsUrl("/telemetry/ws", { token, feeder_id: feederId }) : null;
        },
        onStatus: (status) => setStatus("telemetry", status),
        onClose: (info) => setError("telemetry", describeClose(info)),
        onAuthFailure: revalidateSession,
      }),
      onMessage,
      onOpen,
    );

    return () => {
      if (flushTimer !== null) window.clearTimeout(flushTimer);
      release();
    };
  }, [hasToken, userId, feederId, queryClient]);
};
