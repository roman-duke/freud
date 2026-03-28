import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { Player } from "../../types/game-actions";

type PlayerRole = "host" | "player";

const PlayersContext = createContext<{
  playerRole: PlayerRole;
  roomPlayers: Player[];
  setRoomPlayers: Dispatch<SetStateAction<Player[]>>;
  setPlayerRole: Dispatch<SetStateAction<PlayerRole>>;
} | null>(null);

function PlayersProvider({ children }: { children: ReactNode }) {
  const [roomPlayers, setRoomPlayers] = useState<Player[]>([]);
  const [playerRole, setPlayerRole] = useState<PlayerRole>("player");

  return (
    <PlayersContext.Provider
      value={{ playerRole, setPlayerRole, roomPlayers, setRoomPlayers }}
    >
      {children}
    </PlayersContext.Provider>
  );
}

function usePlayers() {
  const ctx = useContext(PlayersContext);
  if (!ctx)
    throw new Error("usePlayers must be used within a PlayersProvider");

  return ctx;
}

export { PlayersProvider, usePlayers };
