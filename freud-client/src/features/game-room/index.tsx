import { useEffect, useRef, useState } from "react";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { usePlayers } from "@/app/context/player-context";
import { play } from "@/features/home/hooks/sound-effects";
import { Chat } from "./chat";
import { PlayersList } from "./players";
import { ChatBubbles } from "./chat/components/bubbles";
import { Header } from "./components/header";
import { GameStatus } from "./components/game-status";
import { FinalLeaderboard } from "./components/final-leaderboard";
import { GameSetup } from "./components/game-setup";
import { TriviaMode } from "./game-modes/trivia";
import { PictionaryMode } from "./game-modes/pictionary";

export default function GameRoom() {
  const gameRoomRef = useRef<HTMLDivElement | null>(null);
  const [isPseudoMobile, setIsPseudoMobile] = useState(false);
  const { subscribe } = useWS();
  const { setMaxPlayers, setRoomState, setRound, setGameCategory } = useRoom();
  const { setRoomPlayers } = usePlayers();

  // Sync room-level settings from the server
  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "gameSetting" && data.payload.maxPlayers) {
        setMaxPlayers(data.payload.maxPlayers.toString());
      } else if (data.type === "roomReset") {
        setRoomPlayers(data.payload.players);
        setRoomState("setup");
        setRound(0);
        setGameCategory(null);
      }
    });
  }, [subscribe]);

  // Register resize observer callback and also play the sound effect
  // for joining a room
  useEffect(() => {
    const gameRoomElem = gameRoomRef.current;
    if (!gameRoomElem) return;

    const observer = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        const elemDimensions = entry.contentRect;
        const aspectRatio = elemDimensions.width / elemDimensions.height;

        if (aspectRatio <= 1.25) {
          setIsPseudoMobile(true);
        } else {
          setIsPseudoMobile(false);
        }
      });
    });

    observer.observe(gameRoomElem);

    // Play sound effect
    play("roomJoin");

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={gameRoomRef}
      className="game-room w-full md:px-3 md:py-3 overflow-auto md:w-[95%] max-w-315 gap-0.5 md:gap-y-3 md:gap-x-2 md:my-0"
    >
      <Header />
      <GameStatus />
      <PlayersList />
      <MainArea isMobile={isPseudoMobile} />
      <Chat />
    </div>
  );
}

function MainArea({ isMobile }: { isMobile: boolean }) {
  // const { subscribe } = useWS();
  const { roomPlayers } = usePlayers();
  const { roomState, gameMode } = useRoom();

  return (
    <div className="relative flex flex-col [grid-area:canvas] bg-surface-2 pixel-border min-h-0 overflow-hidden">
      {roomState === "setup" && <GameSetup />}

      {(roomState === "config" || roomState === "active") &&
        ((gameMode === "trivia" && <TriviaMode isMobile={isMobile} />) ||
          (gameMode === "pictionary" && <PictionaryMode />))}

      {roomState === "finished" && <FinalLeaderboard players={roomPlayers} />}
      <ChatBubbles />
    </div>
  );
}
