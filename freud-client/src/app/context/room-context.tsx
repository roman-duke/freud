import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";
import type { StrokeGroup } from "@/types/stroke";

type RoomCode = string;
export type RoomStateType = "setup" | "config" | "active" | "finished";
export type GameModeType = "trivia" | "pictionary";
export type CategoryType = "personal" | "general";
export type FormatType = "individual" | "team";

const RoomContext = createContext<{
  strokesGroupsRef: RefObject<StrokeGroup[]>;
  round: number;
  roomCode: RoomCode;
  roomState: RoomStateType;
  gameMode: GameModeType | null;
  gameFormat: FormatType | null;
  gameCategory: CategoryType | null;
  maxPlayers: string;
  isMobile: boolean;
  currentDrawerId: string | null;
  setRound: Dispatch<SetStateAction<number>>;
  setRoomCode: Dispatch<SetStateAction<RoomCode>>;
  setRoomState: Dispatch<SetStateAction<RoomStateType>>;
  setGameMode: Dispatch<SetStateAction<GameModeType | null>>;
  setGameFormat: Dispatch<SetStateAction<FormatType | null>>;
  setGameCategory: Dispatch<SetStateAction<CategoryType | null>>;
  setMaxPlayers: Dispatch<SetStateAction<string>>;
  setIsMobile: Dispatch<SetStateAction<boolean>>;
  setCurrentDrawerId: Dispatch<SetStateAction<string | null>>;
} | null>(null);

function RoomProvider({ children }: { children: ReactNode }) {
  const [roomCode, setRoomCode] = useState<RoomCode>(() =>
    window.location.search.slice(1),
  );
  const [round, setRound] = useState(0);
  const [maxPlayers, setMaxPlayers] = useState("8");
  const [roomState, setRoomState] = useState<RoomStateType>("setup");
  const [gameMode, setGameMode] = useState<GameModeType | null>("trivia");
  const [gameCategory, setGameCategory] = useState<CategoryType | null>(null);
  const [gameFormat, setGameFormat] = useState<FormatType | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [currentDrawerId, setCurrentDrawerId] = useState<string | null>(null);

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
        gameCategory,
        setGameCategory,
        gameFormat,
        setGameFormat,
        isMobile,
        setIsMobile,
        currentDrawerId,
        setCurrentDrawerId,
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
