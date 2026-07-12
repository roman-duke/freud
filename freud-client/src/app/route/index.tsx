import { useEffect, useMemo, useRef, useState } from "react";
import Home from "@/features/home";
import PlayMenu from "@/features/home/components/play-menu";
import JoinRoom from "@/features/home/components/join-room";
import QuickPlay from "@/features/home/components/quick-play";
import GameRoom from "@/features/game-room";
import { usePesudoRoute } from "@/app/context/pseudo-route-context";
import { useWS } from "@/app/context/socket-context";
import { usePlayers } from "@/app/context/player-context";
import { useChat } from "@/app/context/chat-context";
import { NotificationModal } from "@/components/ui/notification-modal";
import { images as sprites } from "@/lib";
import { useRoom } from "../context/room-context";
import { useMusicTheme } from "../context/home-theme";
import { unlock } from "@/features/home/hooks/sound-effects";

function Route() {
  const { myself } = usePlayers();
  const { roomState, setRoomCode } = useRoom();
  const { clearMessages } = useChat();
  const { status, send, subscribe } = useWS();
  const { route, setRoute } = usePesudoRoute();
  const { resumeAudioLoop } = useMusicTheme();
  const [disconnectReason, setDisconnectReason] = useState<
    "connectionLost" | "serverDown" | null
  >(null);
  const wasDisconnectedRef = useRef(false);

  // Based on the current implementation, this is necessary to prevent
  // the stale closure bug with the roomState state variable
  const roomStateRef = useRef(roomState);
  roomStateRef.current = roomState;

  useEffect(() => {
    const audioLoop = () => {
      if (roomStateRef.current !== "active") {
        resumeAudioLoop();
      }
    };
    // Unlock and start the background music loop on user click
    document.addEventListener("click", audioLoop);

    // Also, unlock all the sound effects on click
    document.addEventListener("click", unlock);

    return () => {
      document.removeEventListener("click", unlock);
      document.removeEventListener("click", audioLoop);
    };
  }, []);

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "rejoinFailed") {
        clearMessages();
        setRoomCode("");
        setRoute("home");
        setDisconnectReason("connectionLost");
      }
    });
  }, [subscribe]);

  useEffect(() => {
    // Only run this connection conditionals when the user is already
    // in the game room.
    if (route !== "gameRoom") return;

    if (status === "cleanDisconnect") {
      clearMessages();
      setRoute("home");
      setRoomCode("");
    } else if (status === "abnormalDisconnect") {
      clearMessages();
      setRoute("home");
      setRoomCode("");
      setDisconnectReason("serverDown");
    } else if (status === "disconnected") {
      wasDisconnectedRef.current = true;
      // This is to ensure that this is not the first time connection
    } else if (status === "connected" && wasDisconnectedRef.current) {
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
        <div className="flex flex-col w-full h-full items-center text-text-primary text-4xl font-ps2p space-y-6 overflow-y-auto">
          <header className="space-y-6 mt-20 mb-10">
            <div className="flex items-center justify-center gap-3 animate-jitter">
              <img
                src="/freud-logo.png"
                alt=""
                className="size-10 md:size-12"
              />
              <h1>Freud</h1>
            </div>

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

      {disconnectReason === "connectionLost" && (
        <NotificationModal
          title="Connection Lost!"
          message="You were disconnected from the room. Please check your network and try joining again."
          handleModalVisibility={() => setDisconnectReason(null)}
        />
      )}

      {disconnectReason === "serverDown" && (
        <NotificationModal
          title="Server Unreachable"
          message="The server stopped responding. Please try again later."
          handleModalVisibility={() => setDisconnectReason(null)}
        />
      )}
    </>
  );
}

export default Route;
