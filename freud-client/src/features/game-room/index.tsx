import { useEffect, useRef } from "react";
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
  const { send, subscribe } = useWS();
  const {
    round,
    roomCode,
    setRound,
    setIsMobile,
    setGameMode,
    setRoomState,
    setMaxPlayers,
    setGameFormat,
    setGameCategory,
  } = useRoom();
  const { setRoomPlayers } = usePlayers();

  // Sync room-level settings from the server
  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roomSetting") {
        setMaxPlayers(data.payload.maxPlayers.toString());
      } else if (data.type === "gameSetting") {
        const { gameCategory, gameFormat, gameMode } = data.payload;
        setGameMode(gameMode);
        setGameFormat(gameFormat);
        setGameCategory(gameCategory);
      } else if (data.type === "roomReset") {
        setRound(0);
        setGameMode(null);
        setGameFormat(null);
        setRoomState("setup");
        setGameCategory(null);
        setRoomPlayers(data.payload.players);
      }
    });
  }, [subscribe]);

  useEffect(() => {
    // If the game room component has mounted and the round state does not read 0,
    // then it means this is a late join. In that case, we request for latest question
    if (round !== 0) {
      send({
        type: "game",
        body: {
          type: "requestRoundState",
          payload: {
            roomId: roomCode,
          },
        },
      });
    }
  }, []);

  // Register resize observer callback and also play the sound effect
  // for joining a room
  useEffect(() => {
    const gameRoomElem = gameRoomRef.current;
    if (!gameRoomElem) return;

    const observer = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        const elemDimensions = entry.contentRect;
        const aspectRatio = elemDimensions.width / elemDimensions.height;

        setIsMobile(aspectRatio <= 1.25);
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
      <MainArea />
      <Chat />
    </div>
  );
}

function MainArea() {
  const { roomPlayers } = usePlayers();
  const { roomState, gameMode } = useRoom();

  return (
    <div className="relative flex flex-col [grid-area:canvas] bg-surface-2 pixel-border min-h-0 overflow-hidden">
      {roomState === "setup" && <GameSetup />}

      {(roomState === "config" || roomState === "active") &&
        ((gameMode === "trivia" && <TriviaMode />) ||
          (gameMode === "pictionary" && <PictionaryMode />))}

      {roomState === "finished" && <FinalLeaderboard players={roomPlayers} />}
      <ChatBubbles />
    </div>
  );
}
