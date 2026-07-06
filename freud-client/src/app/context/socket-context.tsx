import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { AppMessageReq, AppMessageRes } from "@/types/game-actions";

const RECONNECT_BASE_DELAY = 350;
const MAX_RECONNECT_DELAY = 30_000;
const HEARTBEAT_TIMEOUT = 15_000;

type SocketConnection =
  | "disconnected"
  | "connected"
  | "connecting"
  | "cleanDisconnect"
  | "abnormalDisconnect";
type Listener = (arg: any) => void;

const WebSocketContext = createContext<{
  setShouldConnect: Dispatch<SetStateAction<boolean>>;
  status: SocketConnection | undefined;
  send: (data: AppMessageReq) => void;
  subscribe: (fn: (arg: AppMessageRes) => void) => () => any;
  disconnect: () => void;
} | null>(null);

function WebSocketProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SocketConnection>();
  const [shouldConnect, setShouldConnect] = useState(false);
  // const [messages, setMessages] = useState([]);
  const wsRef = useRef<WebSocket>(null);
  const reconnectAttempt = useRef(0);
  const reconnectTimer = useRef<number | undefined>(undefined);
  const listenersRef = useRef(new Set<Listener>());
  const heartbeatTimer = useRef<number | undefined>(undefined);
  const disconnectRef = useRef<() => void>(() => {});

  const cleanup = useCallback(() => {
    clearTimeout(reconnectTimer.current);
    clearTimeout(heartbeatTimer.current);

    if (wsRef.current) {
      wsRef.current.onopen = null;
      wsRef.current.onclose = null;
      wsRef.current.onerror = null;
      wsRef.current.onmessage = null;
    }
  }, []);

  const connect = useCallback(() => {
    cleanup();
    setStatus("connecting");

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const webSocketUrl = import.meta.env.DEV
      ? import.meta.env.VITE_FREUD_SOCKET_URL
      : `${protocol}//${window.location.host}`;

    const ws = new WebSocket(webSocketUrl);
    wsRef.current = ws;

    // Assign this to close handler to our disconnect function used to leave the room
    disconnectRef.current = () => ws.close(1000);

    ws.onopen = () => {
      setStatus("connected");
      reconnectAttempt.current = 0;
    };

    ws.onerror = (error) => {
      console.error("Websocket error:", error);
    };

    const resetHeartbeat = () => {
      clearTimeout(heartbeatTimer.current);
      heartbeatTimer.current = setTimeout(() => {
        ws.close(4000);
      }, HEARTBEAT_TIMEOUT);
    };

    ws.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        if (data.type === "ping") {
          resetHeartbeat();
          return;
        }
        listenersRef.current.forEach((fn) => fn(data));
      } catch {
        console.warn("Non-JSON message received:", msg.data);
      }
    };

    ws.onclose = (msg) => {
      clearTimeout(heartbeatTimer.current);

      // Temporary: confirm the frozen-watchdog 4000 boot no longer fires on
      // wake. Expected case is to NOT see code 4000 with visibility "visible" after a
      // phone lock/unlock.
      console.log(
        `[ws close] code=${msg.code} visibility=${document.visibilityState}`,
      );

      // if the code is a 1000, then it means a clean close happened
      // in that case, we are not meant to attempt to reconnect
      if (msg.code === 1000) {
        setShouldConnect(false);
        setStatus("cleanDisconnect");
        return;
      } else if (msg.code === 4000) {
        // Server stopped responding to heartbeats
        setShouldConnect(false);
        setStatus("abnormalDisconnect");
        return;
      }

      setStatus("disconnected");

      // The scheduled time that the websocket reconnection happens in the background
      // Exponential backoff with jitter
      const delay = Math.min(
        RECONNECT_BASE_DELAY * 2 ** reconnectAttempt.current +
          Math.random() * 1000,
        MAX_RECONNECT_DELAY,
      );
      console.log(
        `Reconnecting in ${Math.round(delay)}ms (attempt ${reconnectAttempt.current + 1})`,
      );
      reconnectAttempt.current += 1;
      reconnectTimer.current = setTimeout(connect, delay);
    };
  }, []);

  useEffect(() => {
    if (!shouldConnect) return;
    connect();
    return () => {
      cleanup();
    };
  }, [connect, shouldConnect]);

  // Mobile browsers freeze a backgrounded tab: JS timers stop mid-countdown and
  // then fire the instant it resumes.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        clearTimeout(heartbeatTimer.current);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  // Send message to the server over the socket connection
  const send = useCallback((data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  }, []);

  // Subscribe/unsubscribe pattern - components only re-render for messages they care about
  const subscribe = useCallback((fn: (...args: any[]) => any) => {
    listenersRef.current.add(fn);
    return () => listenersRef.current.delete(fn);
  }, []);

  return (
    <WebSocketContext.Provider
      value={{ status, send, subscribe, setShouldConnect, disconnect: disconnectRef.current }}
    >
      {children}
    </WebSocketContext.Provider>
  );
}

function useWS() {
  const context = useContext(WebSocketContext);
  if (!context)
    throw new Error("useWS must be used within a WebSocketProvider");

  return context;
}

export { WebSocketProvider, useWS };
