import { WebSocket } from "ws";
import { GameSocket } from "../schemas/socket";

// This is meant to hold an in-memory state of the link between the socket
// connections and the respective playerIds

export const socketMap = new Map<string, GameSocket>();

// This is meant to hold an in-memory state of the link between rooms and the
// timerId for scheduling
export const timerIdsMap = new Map<
  string,
  {
    nextRoundId?: NodeJS.Timeout;
    questionId?: NodeJS.Timeout;
    roundEndId?: NodeJS.Timeout;
  }
>();

// Grace period timers for disconnected players. If the player reconnects
// before the timer elapses, they are restored. Otherwise they are evicted.
export const disconnectTimerMap = new Map<string, NodeJS.Timeout>();

// in-memory state of the link between room and the respective controller for
// canceling async round operations
export const signalMap = new Map<string, AbortController>();

// in-memory state of the link between room and the controller for canceling
// async pixel reveal operations
export const pixelRevealSignalMap = new Map<string, AbortController>();
