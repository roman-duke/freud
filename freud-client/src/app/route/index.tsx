import { useEffect, useMemo, useRef, useState } from "react";
import Home from "@/features/home";
import PlayMenu from "@/features/home/components/play-menu";
import JoinRoom from "@/features/home/components/join-room";
import QuickPlay from "@/features/home/components/quick-play";
import GameRoom from "@/features/game-room";
import { usePesudoRoute } from "@/app/context/pseudo-route-context";
import { useWS } from "@/app/context/socket-context";
import { usePlayers } from "@/app/context/player-context";
import { NotificationModal } from "@/components/ui/notification-modal";
import { images as sprites } from "@/lib";

const DISCONNECT_GRACE_PERIOD = 15_000;

function Route() {
  const { route, setRoute } = usePesudoRoute();
  const { status, send } = useWS();
  const { myself } = usePlayers();
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const disconnectTimerRef = useRef<number | undefined>(undefined);
  const wasDisconnectedRef = useRef(false);

  useEffect(() => {
    // Only run the grace period logic when the user is in the game room
    if (route !== "gameRoom") return;

    if (status === "cleanDisconnect") {
      setRoute("home");
      setShowDisconnectModal(true);
    } else if (status === "disconnected") {
      wasDisconnectedRef.current = true;
      disconnectTimerRef.current = setTimeout(() => {
        setRoute("home");
        setShowDisconnectModal(true);
      }, DISCONNECT_GRACE_PERIOD);
      // This is to ensure that this is not the first time connection
    } else if (status === "connected" && wasDisconnectedRef.current) {
      clearTimeout(disconnectTimerRef.current);
      wasDisconnectedRef.current = false;

      // Send rejoin message so the server re-maps our socket
      if (myself?.id) {
        send({
          type: "game",
          body: {
            type: "rejoinRoom",
            payload: { playerId: myself.id },
          },
        });
      }
    }

    return () => clearTimeout(disconnectTimerRef.current);
  }, [status, route]);

  const randomSprites = useMemo(
    () =>
      Array(6)
        .fill(0)
        .reduce((acc: string[]) => {
          let imageUrl: string;
          do {
            imageUrl = sprites[Math.floor(Math.random() * 48)];
          } while (acc.includes(imageUrl));
          acc.push(imageUrl);
          return acc;
        }, []),
    [],
  );

  const headerRoutes: string[] = ["home", "play", "joinRoom", "quickPlay"];
  const showHeader = headerRoutes.includes(route);

  return (
    <>
      {showHeader && (
        <div className="flex flex-col w-full h-full items-center text-text-primary text-4xl font-ps2p space-y-6">
          <header className="space-y-6 mt-20 mb-10">
            <h1 className="text-center animate-jitter">Freud</h1>

            <div className="flex items-center gap-3.5">
              {/* TODO: Update this so that the sprites don't have a uniform jitter */}
              {randomSprites.map((imageUrl, idx) => (
                <img
                  key={idx}
                  src={imageUrl}
                  className="animate-jitter size-10 md:size-12"
                />
              ))}
            </div>
          </header>

          {route === "home" && <Home />}
          {route === "play" && <PlayMenu />}
          {route === "joinRoom" && <JoinRoom />}
          {route === "quickPlay" && <QuickPlay />}
        </div>
      )}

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
