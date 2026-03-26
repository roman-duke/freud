import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

type RoomCode = string;

const RoomCodeContext = createContext<{
  roomCode: RoomCode;
  setRoomCode: Dispatch<SetStateAction<RoomCode>>;
} | null>(null);

function RoomCodeProvider({ children }: { children: ReactNode }) {
  const [roomCode, setRoomCode] = useState<RoomCode>(() => window.location.search.slice(1));

  return (
    <RoomCodeContext.Provider value={{ roomCode, setRoomCode }}>
      {children}
    </RoomCodeContext.Provider>
  );
}

function useRoomCode() {
  const ctx = useContext(RoomCodeContext);
  if (!ctx)
    throw new Error("useRoomCode must be used within a RoomCodeProvider");

  return ctx;
}

export { RoomCodeProvider, useRoomCode };
