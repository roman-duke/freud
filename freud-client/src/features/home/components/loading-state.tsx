import type { ReactNode } from "react";

function LoadingStateWrapper({ children }: { children: ReactNode }) {
  return (
    <div className="fixed bg-background/80 inset-0 flex justify-center items-center">
      {children}
    </div>
  );
}

export default function EnteringRoom({ role }: { role: "host" | "player" }) {
  console.log("I am actually being rendered");
  return (
    <LoadingStateWrapper>
      <p className="text-2xl text-center text-white">
        {role === "host" ? "Creating" : "Joining"}
        <span className="inline-block w-[3ch] text-left animate-ellipsis" />
      </p>
    </LoadingStateWrapper>
  );
}
