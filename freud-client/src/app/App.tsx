import { useEffect } from "react";
import { WebSocketProvider } from "./context/socket-context";
import { PseudoRouteProvider } from "./context/pseudo-route-context";
import Route from "./route";
import { PlayerRoleProvider } from "./context/player-context";
import { ChatProvider } from "./context/chat-context";
import { RoomCodeProvider } from "./context/room-code-context";
import { UsernameProvider } from "./context/username-context";

function App() {
  useEffect(() => {
    let seed = 1;
    const turbulenceElem = document.getElementById(
      "turb",
    ) as SVGFETurbulenceElement | null;
    if (!turbulenceElem) return;

    const intervalId = setInterval(() => {
      seed = (seed % 8) + 1;
      turbulenceElem.setAttribute("seed", seed.toString());

      // Grab all jittered elements
      const elements = document.querySelectorAll(".animate-jitter");

      if (!elements) return;
      // Force mobile browsers to re-evaluate the filter
      elements.forEach((el) => {
        (el as HTMLElement).style.filter = "none";
      });

      requestAnimationFrame(() => {
        elements.forEach((el) => {
          (el as HTMLElement).style.filter = "";
        });
      });
    }, 250);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  return (
    <WebSocketProvider webSocketUrl={import.meta.env.VITE_FREUD_SOCKET_URL}>
      <PseudoRouteProvider>
        <PlayerRoleProvider>
          <RoomCodeProvider>
            <UsernameProvider>
              <ChatProvider>
                <Route />
              </ChatProvider>
            </UsernameProvider>
          </RoomCodeProvider>
        </PlayerRoleProvider>
      </PseudoRouteProvider>
    </WebSocketProvider>
  );
}

export default App;
