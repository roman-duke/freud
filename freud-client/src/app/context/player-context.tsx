import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

type PlayerRole = "host" | "player";

const PlayerRoleContext = createContext<{
  playerRole: PlayerRole;
  setPlayerRole: Dispatch<SetStateAction<PlayerRole>>;
} | null>(null);

function PlayerRoleProvider({ children }: { children: ReactNode }) {
  const [playerRole, setPlayerRole] = useState<"host" | "player">("player");

  return (
    <PlayerRoleContext.Provider value={{ playerRole, setPlayerRole }}>
      {children}
    </PlayerRoleContext.Provider>
  );
}

function usePlayerRole() {
  const ctx = useContext(PlayerRoleContext);
  if (!ctx)
    throw new Error("usePlayerRole must be used within a PlayerRoleProvider");

  return ctx;
}

export { PlayerRoleProvider, usePlayerRole };
