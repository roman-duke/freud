import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

type RoomCode = string;
export type RoomStateType = "setup" | "config" | "active" | "finished";
export type GameModeType = "trivia" | "pictionary" | "linarov";

const RoomContext = createContext<{
  round: number;
  roomCode: RoomCode;
  roomState: RoomStateType;
  gameMode: GameModeType | null;
  setRound: Dispatch<SetStateAction<number>>;
  setRoomCode: Dispatch<SetStateAction<RoomCode>>;
  setRoomState: Dispatch<SetStateAction<RoomStateType>>;
  setGameMode: Dispatch<SetStateAction<GameModeType | null>>;
} | null>(null);

function RoomProvider({ children }: { children: ReactNode }) {
  const [roomCode, setRoomCode] = useState<RoomCode>(() =>
    window.location.search.slice(1),
  );
  const [roomState, setRoomState] = useState<RoomStateType>("setup");
  const [gameMode, setGameMode] = useState<GameModeType | null>(null);
  const [round, setRound] = useState(0);

  return (
    <RoomContext.Provider
      value={{
        round,
        setRound,
        roomCode,
        setRoomCode,
        roomState,
        setRoomState,
        gameMode,
        setGameMode,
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
