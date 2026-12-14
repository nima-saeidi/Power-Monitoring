import { useEffect } from "react";
import { useCloseSocketsOnLogout } from "@/core/lib/websocket/useCloseSocketsOnLogout";
import { useTelemetryWebSocket } from "@/features/Dashboard/hooks/useTelemetryWebSocket";
import { useNotificationWebSocket } from "@/features/notifications/hooks/useNotificationWebSocket";
import GlobalToastContainer from "./components/GlobalToastContainer";
import { soundManager } from "./engine/soundManager";

export default function GlobalRealtimeProvider() {
  useNotificationWebSocket();
  useTelemetryWebSocket();
  useCloseSocketsOnLogout();

  useEffect(() => {
    soundManager.init();
  }, []);

  return <GlobalToastContainer />;
}
