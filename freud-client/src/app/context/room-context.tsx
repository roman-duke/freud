import {
  createContext,
  useContext,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from "react";
import type { StrokeGroup } from "@/types/stroke";

type RoomCode = string;
export type RoomStateType = "setup" | "config" | "active" | "finished";
export type GameModeType = "trivia" | "pictionary" | "linarov";

const RoomContext = createContext<{
  strokesGroupsRef: RefObject<StrokeGroup[]>;
  round: number;
  roomCode: RoomCode;
  roomState: RoomStateType;
  gameMode: GameModeType | null;
  maxPlayers: string;
  setRound: Dispatch<SetStateAction<number>>;
  setRoomCode: Dispatch<SetStateAction<RoomCode>>;
  setRoomState: Dispatch<SetStateAction<RoomStateType>>;
  setGameMode: Dispatch<SetStateAction<GameModeType | null>>;
  setMaxPlayers: Dispatch<SetStateAction<string>>;
} | null>(null);

function RoomProvider({ children }: { children: ReactNode }) {
  const [roomCode, setRoomCode] = useState<RoomCode>(() =>
    window.location.search.slice(1),
  );
  const [round, setRound] = useState(0);
  const [roomState, setRoomState] = useState<RoomStateType>("setup");
  const [gameMode, setGameMode] = useState<GameModeType | null>(null);
  const [maxPlayers, setMaxPlayers] = useState("8");

  const strokesGroupsRef = useRef<StrokeGroup[]>([]);

  return (
    <RoomContext.Provider
      value={{
        strokesGroupsRef,
        round,
        setRound,
        roomCode,
        setRoomCode,
        roomState,
        setRoomState,
        gameMode,
        setGameMode,
        maxPlayers,
        setMaxPlayers,
      }}
    >
      {children}
    </RoomContext.Provider>
  );
}

function useRoom() {
  const ctx = useContext(RoomContext);
  if (!ctx)
    throw new Error("useRoomCode must be used within a RoomCodeProvider");

  return ctx;
}

export { RoomProvider, useRoom };
