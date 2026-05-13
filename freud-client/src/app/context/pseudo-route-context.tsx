import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

const PseudoRouteContext = createContext<{
  route: PesudoRoutePath;
  setRoute: Dispatch<SetStateAction<PesudoRoutePath>>;
} | null>(null);

type PesudoRoutePath = "home" | "play" | "quickPlay" | "joinRoom" | "gameRoom";

function PseudoRouteProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<PesudoRoutePath>("home");

  return (
    <PseudoRouteContext.Provider value={{ route, setRoute }}>
      {children}
    </PseudoRouteContext.Provider>
  );
}

function usePesudoRoute() {
  const ctx = useContext(PseudoRouteContext);
  if (!ctx)
    throw new Error("usePseudoRoute must be used within a PesudoRouteProvider");

  return ctx;
}

export { PseudoRouteProvider, usePesudoRoute };
