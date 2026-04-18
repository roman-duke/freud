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
  roomState: RoomStateType;
  roomCode: RoomCode;
  gameMode: GameModeType | null;
  setGameMode: Dispatch<SetStateAction<GameModeType | null>>;
  setRoomState: Dispatch<SetStateAction<RoomStateType>>;
  setRoomCode: Dispatch<SetStateAction<RoomCode>>;
} | null>(null);

function RoomProvider({ children }: { children: ReactNode }) {
  const [roomCode, setRoomCode] = useState<RoomCode>(() =>
    window.location.search.slice(1),
  );
  const [roomState, setRoomState] = useState<RoomStateType>("setup");
  const [gameMode, setGameMode] = useState<GameModeType | null>(null);

  return (
    <RoomContext.Provider
      value={{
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
