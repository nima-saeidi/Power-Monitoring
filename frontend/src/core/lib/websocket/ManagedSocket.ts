export type SocketStatus = "idle" | "connecting" | "connected" | "reconnecting" | "disconnected" | "auth_error";

export interface ManagedSocketOptions {
  buildUrl: () => string | null;
  onMessage: (message: unknown) => void;
  onStatus?: (status: SocketStatus) => void;
  onOpen?: (info: { isReconnect: boolean }) => void;
  onClose?: (info: { code: number; opened: boolean }) => void;
  onAuthFailure?: () => Promise<boolean>;
  heartbeatIntervalMs?: number;
  heartbeatTimeoutMs?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
}

const POLICY_VIOLATION = 1008;
const HEARTBEAT_TIMEOUT = 4000;
const MAX_AUTH_RETRIES = 1;
const HANDSHAKE_FAILURES_BEFORE_CHECK = 2;
const HANDSHAKE_RECHECK_EVERY = 6;

export class ManagedSocket {
  private ws: WebSocket | null = null;
  private status: SocketStatus = "idle";
  private running = false;
  private attempt = 0;
  private authFailures = 0;
  private handshakeFailures = 0;
  private hasConnectedBefore = false;
  private reconnectTimer: number | null = null;
  private heartbeatTimer: number | null = null;
  private pongTimer: number | null = null;
  private readonly opts: Required<Omit<ManagedSocketOptions, "onStatus" | "onOpen" | "onClose" | "onAuthFailure">> &
    Pick<ManagedSocketOptions, "onStatus" | "onOpen" | "onClose" | "onAuthFailure">;

  constructor(options: ManagedSocketOptions) {
    this.opts = {
      heartbeatIntervalMs: 25_000,
      heartbeatTimeoutMs: 10_000,
      baseDelayMs: 1_000,
      maxDelayMs: 30_000,
      ...options,
    };
  }

  getStatus() {
    return this.status;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.authFailures = 0;
    this.handshakeFailures = 0;
    window.addEventListener("online", this.handleOnline);
    this.connect();
  }

  stop() {
    this.running = false;
    window.removeEventListener("online", this.handleOnline);
    this.clearTimers();
    const ws = this.ws;
    this.ws = null;
    if (ws) {
      this.detach(ws);
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) ws.close(1000, "client stop");
    }
    this.setStatus("disconnected");
  }

  private setStatus(status: SocketStatus) {
    if (this.status === status) return;
    this.status = status;
    this.opts.onStatus?.(status);
  }

  private connect() {
    if (!this.running) return;
    const url = this.opts.buildUrl();
    if (!url) {
      this.running = false;
      this.setStatus("auth_error");
      void this.opts.onAuthFailure?.();
      return;
    }

    this.setStatus(this.hasConnectedBefore || this.attempt > 0 ? "reconnecting" : "connecting");
    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch {
      this.scheduleReconnect();
      return;
    }
    this.ws = ws;
    let opened = false;

    ws.onopen = () => {
      if (this.ws !== ws) return;
      opened = true;
      const isReconnect = this.hasConnectedBefore;
      this.hasConnectedBefore = true;
      this.attempt = 0;
      this.handshakeFailures = 0;
      this.setStatus("connected");
      this.startHeartbeat();
      this.opts.onOpen?.({ isReconnect });
    };

    ws.onmessage = (event: MessageEvent) => {
      if (this.ws !== ws) return;
      this.authFailures = 0;
      this.clearPongTimer();
      if (typeof event.data !== "string") return;
      const text = event.data.trim();
      if (text === "pong" || text === "ping") return;
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        return;
      }
      try {
        this.opts.onMessage(parsed);
      } catch {
      }
    };

    ws.onerror = () => {
    };

    ws.onclose = (event: CloseEvent) => {
      if (this.ws !== ws) return;
      this.ws = null;
      this.clearTimers();
      if (!this.running) {
        this.setStatus("disconnected");
        return;
      }
      try {
        this.opts.onClose?.({ code: event.code, opened });
      } catch {
      }
      if (event.code === POLICY_VIOLATION) {
        void this.handleAuthClose();
        return;
      }
      if (!opened) {
        this.handshakeFailures += 1;
        const n = this.handshakeFailures;
        const check =
          n === HANDSHAKE_FAILURES_BEFORE_CHECK ||
          (n > HANDSHAKE_FAILURES_BEFORE_CHECK && (n - HANDSHAKE_FAILURES_BEFORE_CHECK) % HANDSHAKE_RECHECK_EVERY === 0);
        if (check) {
          void this.verifySessionThenRetry();
          return;
        }
      }
      this.scheduleReconnect();
    };
  }

  private async verifySessionThenRetry() {
    if (!this.opts.onAuthFailure) {
      this.scheduleReconnect();
      return;
    }
    this.setStatus("reconnecting");
    let valid = false;
    try {
      valid = await this.opts.onAuthFailure();
    } catch {
      valid = false;
    }
    if (!this.running) return;
    if (valid) {
      this.scheduleReconnect();
    } else {
      this.running = false;
      window.removeEventListener("online", this.handleOnline);
      this.setStatus("auth_error");
    }
  }

  private async handleAuthClose() {
    this.authFailures += 1;
    if (this.authFailures > MAX_AUTH_RETRIES || !this.opts.onAuthFailure) {
      this.running = false;
      window.removeEventListener("online", this.handleOnline);
      this.setStatus("auth_error");
      return;
    }
    this.setStatus("reconnecting");
    let stillValid = false;
    try {
      stillValid = await this.opts.onAuthFailure();
    } catch {
      stillValid = false;
    }
    if (!this.running) return;
    if (stillValid) {
      this.scheduleReconnect();
    } else {
      this.running = false;
      window.removeEventListener("online", this.handleOnline);
      this.setStatus("auth_error");
    }
  }

  private scheduleReconnect() {
    if (!this.running) return;
    this.setStatus("reconnecting");
    const exp = Math.min(this.opts.maxDelayMs, this.opts.baseDelayMs * 2 ** this.attempt);
    const delay = exp / 2 + Math.random() * (exp / 2);
    this.attempt += 1;
    this.clearReconnectTimer();
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private handleOnline = () => {
    if (!this.running || this.ws) return;
    this.clearReconnectTimer();
    this.attempt = 0;
    this.connect();
  };

  private startHeartbeat() {
    this.clearHeartbeat();
    this.heartbeatTimer = window.setInterval(() => {
      const ws = this.ws;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      try {
        ws.send("ping");
      } catch {
        return;
      }
      this.clearPongTimer();
      this.pongTimer = window.setTimeout(() => {
        if (this.ws === ws) ws.close(HEARTBEAT_TIMEOUT, "heartbeat timeout");
      }, this.opts.heartbeatTimeoutMs);
    }, this.opts.heartbeatIntervalMs);
  }

  private detach(ws: WebSocket) {
    ws.onopen = null;
    ws.onmessage = null;
    ws.onerror = null;
    ws.onclose = null;
  }

  private clearPongTimer() {
    if (this.pongTimer !== null) window.clearTimeout(this.pongTimer);
    this.pongTimer = null;
  }

  private clearHeartbeat() {
    if (this.heartbeatTimer !== null) window.clearInterval(this.heartbeatTimer);
    this.heartbeatTimer = null;
    this.clearPongTimer();
  }

  private clearReconnectTimer() {
    if (this.reconnectTimer !== null) window.clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
  }

  private clearTimers() {
    this.clearHeartbeat();
    this.clearReconnectTimer();
  }
}
