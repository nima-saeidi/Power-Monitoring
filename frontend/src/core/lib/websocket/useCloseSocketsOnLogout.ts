import { useEffect } from "react";
import { useAuthStore } from "@/zustand/store/authStore";
import { useRealtimeStore } from "@/zustand/store/realtimeStore";
import { resetAlertEngine } from "@/features/alerts/engine/eventProcessor";
import { closeAllSockets } from "./registry";

export const useCloseSocketsOnLogout = () => {
  useEffect(
    () =>
      useAuthStore.subscribe((state, prev) => {
        if (prev.accessToken && !state.accessToken) {
          closeAllSockets();
          useRealtimeStore.getState().reset();
          resetAlertEngine();
        }
      }),
    [],
  );
};
