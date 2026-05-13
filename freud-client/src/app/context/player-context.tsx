import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { Player } from "@/types/game-actions";

type PlayerRole = "host" | "player";
type Myself = Omit<Player, "score"> & { role: PlayerRole };

const PlayersContext = createContext<{
  hostId: string;
  myself: Myself | null,
  roomPlayers: Player[];
  setHostId: Dispatch<SetStateAction<string>>;
  setMyself: Dispatch<SetStateAction<Myself | null>>;
  setRoomPlayers: Dispatch<SetStateAction<Player[]>>;
} | null>(null);

function PlayersProvider({ children }: { children: ReactNode }) {
  const [hostId, setHostId] = useState("");
  const [roomPlayers, setRoomPlayers] = useState<Player[]>([]);
  const [myself, setMyself] = useState<Myself | null>(null);

  return (
    <PlayersContext.Provider
      value={{
        hostId,
        setHostId,
        myself,
        roomPlayers,
        setMyself,
        setRoomPlayers,
      }}
    >
      {children}
    </PlayersContext.Provider>
  );
}

function usePlayers() {
  const ctx = useContext(PlayersContext);
  if (!ctx) throw new Error("usePlayers must be used within a PlayersProvider");

  return ctx;
}

export { PlayersProvider, usePlayers };
