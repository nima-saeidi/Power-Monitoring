import { create } from "zustand";
import type { SocketStatus } from "@/core/lib/websocket/ManagedSocket";

export type RealtimeChannel = "notifications" | "telemetry";

interface ChannelState {
  status: SocketStatus;
  lastEventAt: number | null;
  lastError: { message: string; at: number } | null;
}

interface RealtimeState {
  channels: Record<RealtimeChannel, ChannelState>;
  setStatus: (channel: RealtimeChannel, status: SocketStatus) => void;
  markEvent: (channel: RealtimeChannel, at?: number) => void;
  setError: (channel: RealtimeChannel, message: string | null) => void;
  reset: () => void;
}

const initial = (): Record<RealtimeChannel, ChannelState> => ({
  notifications: { status: "idle", lastEventAt: null, lastError: null },
  telemetry: { status: "idle", lastEventAt: null, lastError: null },
});

export const useRealtimeStore = create<RealtimeState>()((set) => ({
  channels: initial(),
  setStatus: (channel, status) =>
    set((s) => ({ channels: { ...s.channels, [channel]: { ...s.channels[channel], status } } })),
  markEvent: (channel, at = Date.now()) =>
    set((s) => ({ channels: { ...s.channels, [channel]: { ...s.channels[channel], lastEventAt: at } } })),
  setError: (channel, message) =>
    set((s) => ({
      channels: {
        ...s.channels,
        [channel]: { ...s.channels[channel], lastError: message ? { message, at: Date.now() } : null },
      },
    })),
  reset: () => set({ channels: initial() }),
}));

export const useChannelState = (channel: RealtimeChannel) => useRealtimeStore((s) => s.channels[channel]);
