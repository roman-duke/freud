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
  playerId: string;
  roomPlayers: Player[];
  playerRole: PlayerRole;
  setPlayerId: Dispatch<SetStateAction<string>>;
  setRoomPlayers: Dispatch<SetStateAction<Player[]>>;
  setPlayerRole: Dispatch<SetStateAction<PlayerRole>>;
} | null>(null);

function PlayersProvider({ children }: { children: ReactNode }) {
  const [playerId, setPlayerId] = useState("");
  const [roomPlayers, setRoomPlayers] = useState<Player[]>([]);
  const [playerRole, setPlayerRole] = useState<PlayerRole>("player");

  return (
    <PlayersContext.Provider
      value={{
        playerId,
        playerRole,
        roomPlayers,
        setPlayerId,
        setPlayerRole,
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
