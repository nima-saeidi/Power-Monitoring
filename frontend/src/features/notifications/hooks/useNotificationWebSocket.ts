import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { acquireSocket } from "@/core/lib/websocket/registry";
import { getUsableToken, revalidateSession } from "@/core/lib/websocket/session";
import { buildWsUrl, describeClose } from "@/core/lib/websocket/url";
import { useAuthStore } from "@/zustand/store/authStore";
import { useRealtimeStore } from "@/zustand/store/realtimeStore";
import { processNotification } from "@/features/alerts/engine/eventProcessor";
import { parseNotificationMessage } from "../types/socket";
import { insertNotification, NOTIFICATIONS_KEY } from "../utils/cache";

export const useNotificationWebSocket = () => {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const hasToken = useAuthStore((s) => !!s.accessToken);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!hasToken || userId === null) return;
    const { setStatus, markEvent, setError } = useRealtimeStore.getState();

    const onMessage = (raw: unknown) => {
      const msg = parseNotificationMessage(raw);
      if (!msg) return;
      const n = msg.data;
      if (n.user_id !== userId) return;
      markEvent("notifications");
      if (!processNotification(n)) return;
      insertNotification(queryClient, n);
    };

    const onOpen = ({ isReconnect }: { isReconnect: boolean }) => {
      setError("notifications", null);
      if (isReconnect) void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
    };

    return acquireSocket(
      `notifications:${userId}`,
      () => ({
        buildUrl: () => {
          const token = getUsableToken();
          return token ? buildWsUrl(`/notifications/ws/${userId}`, { token }) : null;
        },
        onStatus: (status) => setStatus("notifications", status),
        onClose: (info) => setError("notifications", describeClose(info)),
        onAuthFailure: revalidateSession,
      }),
      onMessage,
      onOpen,
    );
  }, [hasToken, userId, queryClient]);
};
