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
import type { AppMessageReq, AppMessageRes } from "../../types/game-actions";

const RECONNECT_BASE_DELAY = 1000;
const MAX_RECONNECT_DELAY = 30000;

type SocketConnection = "disconnected" | "connected" | "connecting";
type Listener = (arg: any) => void;

const WebSocketContext = createContext<{
  setShouldConnect: Dispatch<SetStateAction<boolean>>;
  status: SocketConnection | undefined;
  send: (data: AppMessageReq) => void;
  subscribe: (fn: (arg: AppMessageRes) => void) => () => any;
} | null>(null);

function WebSocketProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SocketConnection>();
  const [shouldConnect, setShouldConnect] = useState(false);
  // const [messages, setMessages] = useState([]);
  const wsRef = useRef<WebSocket>(null);
  const reconnectAttempt = useRef(0);
  const reconnectTimer = useRef<number | undefined>(undefined);
  const listenersRef = useRef(new Set<Listener>());

  const cleanup = useCallback(() => {
    clearTimeout(reconnectTimer.current);

    if (wsRef.current) {
      wsRef.current.onopen = null;
      wsRef.current.onclose = null;
      wsRef.current.onerror = null;
      wsRef.current.onmessage = null;
      wsRef.current.close();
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

    ws.onopen = () => {
      setStatus("connected");
      reconnectAttempt.current = 0;
    };

    ws.onerror = (error) => {
      console.error("Websocket error:", error);
    };

    ws.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        if (data.type === "WELCOME") return; // Ignore the Welcome message
        // if (data.type === "pong") return; // Ignore heartbeat responses
        // Fan out to all subscribers
        listenersRef.current.forEach((fn) => fn(data));
      } catch {
        console.warn("Non-JSON message received:", msg.data);
      }
    };

    ws.onclose = (msg) => {
      // if the code is a 1000, then it means a clean close happened
      // in that case, we are not meant to attempt to reconnect
      if (msg.code === 1000) return;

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
      value={{ status, send, subscribe, setShouldConnect }}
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
