import { WebSocket } from "ws";
import { GameSocket } from "../schemas/socket";

// This is meant to hold an in-memory state of the link between the socket
// connections and the respective playerIds

export const socketMap = new Map<string, GameSocket>();

// This is meant to hold an in-memory state of the link between rooms and the
// timerId for scheduling
export const roomTimerIdMap = new Map<string, NodeJS.Timeout>();
