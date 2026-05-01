import { useEffect, useRef, useState } from "react";
import Home from "@/features/home";
import GameRoom from "@/features/game-room";
import { usePesudoRoute } from "@/app/context/pseudo-route-context";
import { useWS } from "@/app/context/socket-context";
import { usePlayers } from "@/app/context/player-context";
import { NotificationModal } from "@/components/ui/notification-modal";

const DISCONNECT_GRACE_PERIOD = 15_000;

function Route() {
  const { route, setRoute } = usePesudoRoute();
  const { status, send } = useWS();
  const { playerId } = usePlayers();
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const disconnectTimerRef = useRef<number | undefined>(undefined);
  const wasDisconnectedRef = useRef(false);

  useEffect(() => {
    // Only run the grace period logic when the user is in the game room
    console.log("[Route] status:", status, "wasDisconnected:", wasDisconnectedRef.current);
    if (route !== "gameRoom") return;

    if (status === "disconnected") {
      wasDisconnectedRef.current = true;
      console.log("I have been set to true bro!");
      disconnectTimerRef.current = setTimeout(() => {
        setRoute("home");
        setShowDisconnectModal(true);
      }, DISCONNECT_GRACE_PERIOD);
      // This is to ensure that this is not the first time connection
    } else if (status === "connected" && wasDisconnectedRef.current) {
      clearTimeout(disconnectTimerRef.current);
      wasDisconnectedRef.current = false;

      // Send rejoin message so the server re-maps our socket
      if (playerId) {
        send({
          type: "game",
          body: {
            type: "rejoinRoom",
            payload: { playerId },
          },
        });
      }
    }

    return () => clearTimeout(disconnectTimerRef.current);
  }, [status, route]);

  return (
    <>
      {route === "home" && <Home />}
      {route === "gameRoom" && <GameRoom />}

      {showDisconnectModal && (
        <NotificationModal
          title="Connection Lost!"
          message="You were disconnected from the room. Please check your network and try joining again."
          handleModalVisibility={() => setShowDisconnectModal(false)}
        />
      )}
    </>
  );
}

export default Route;
