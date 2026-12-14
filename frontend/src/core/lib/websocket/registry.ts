import { ManagedSocket, type ManagedSocketOptions } from "./ManagedSocket";

type Listener = (message: unknown) => void;
type OpenListener = (info: { isReconnect: boolean }) => void;

interface Entry {
  socket: ManagedSocket;
  refs: number;
  listeners: Set<Listener>;
  openListeners: Set<OpenListener>;
  stopTimer: number | null;
}

const entries = new Map<string, Entry>();

const RELEASE_GRACE_MS = 1_000;

type FactoryOptions = Omit<ManagedSocketOptions, "onMessage" | "onOpen">;

export const acquireSocket = (
  key: string,
  createOptions: () => FactoryOptions,
  listener: Listener,
  onOpen?: OpenListener,
) => {
  let entry = entries.get(key);
  if (!entry) {
    const listeners = new Set<Listener>();
    const openListeners = new Set<OpenListener>();
    const socket = new ManagedSocket({
      ...createOptions(),
      onMessage: (message) => listeners.forEach((l) => l(message)),
      onOpen: (info) => openListeners.forEach((l) => l(info)),
    });
    entry = { socket, refs: 0, listeners, openListeners, stopTimer: null };
    entries.set(key, entry);
  }

  if (entry.stopTimer !== null) {
    window.clearTimeout(entry.stopTimer);
    entry.stopTimer = null;
  }
  entry.refs += 1;
  entry.listeners.add(listener);
  if (onOpen) entry.openListeners.add(onOpen);
  entry.socket.start();

  const current = entry;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    current.refs -= 1;
    current.listeners.delete(listener);
    if (onOpen) current.openListeners.delete(onOpen);
    if (current.refs > 0) return;
    current.stopTimer = window.setTimeout(() => {
      if (current.refs > 0) return;
      current.socket.stop();
      if (entries.get(key) === current) entries.delete(key);
    }, RELEASE_GRACE_MS);
  };
};

export const closeAllSockets = () => {
  entries.forEach((entry) => {
    if (entry.stopTimer !== null) window.clearTimeout(entry.stopTimer);
    entry.socket.stop();
  });
  entries.clear();
};
