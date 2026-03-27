import { createContext, useContext, useState, type ReactNode } from "react";

const UsernameContext = createContext<{
  username: string;
  setUsername: (arg: string) => void;
} | null>(null);

function UsernameProvider({ children }: { children: ReactNode }) {
  const [username, setUsername] = useState<string>("");

  return (
    <UsernameContext.Provider value={{ username, setUsername }}>
      {children}
    </UsernameContext.Provider>
  );
}

function useUsername() {
  const ctx = useContext(UsernameContext);
  if (!ctx) {
    throw new Error("useUsername must be used within a UsernameProvider");
  }

  return ctx;
}

export { UsernameProvider, useUsername };
