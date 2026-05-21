import { useEffect, useRef, useState } from "react";
import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useChat } from "@/app/context/chat-context";
import { Player } from "./player";

export function PlayersList() {
  const { myself, hostId, roomPlayers } = usePlayers();
  const { gameCategory } = useRoom();
  const { messages } = useChat();
  const [shouldShow, setShouldShow] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);
  const playerCardRef = useRef<HTMLDivElement>(null);
  const playersListRef = useRef<HTMLDivElement>(null);
  // const [pages, setPages] = useState(0);

  const lastMessage = messages[messages.length - 1];
  const lastUserMessage = lastMessage?.type === "userMessage" ? lastMessage : null;

  useEffect(() => {
    if (!lastUserMessage) return;

    setShouldShow(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setShouldShow(false), 2500);

    return () => clearTimeout(timerRef.current);
  }, [messages.length]);

  // useEffect(() => {
  //   const playersListElem = playersListRef.current;
  //   const playerCardElem = playerCardRef.current;

  //   if (!playerCardElem || !playersListElem) return;

  //   const containerHeight = playersListElem.getBoundingClientRect().height;
  //   const cardHeight = playerCardElem.getBoundingClientRect().height;

  //   const maxPlayersPerCard = (containerHeight / cardHeight) | 0;

  // }, [roomPlayers]);

  return (
    <div
      ref={playersListRef}
      className="[grid-area:players] flex flex-col gap-y-0.5 md:gap-y-2 players-list hide-native-scrollbar"
    >
      {roomPlayers.map((player) => (
        <Player
          ref={playerCardRef}
          key={player.id}
          isMyself={player.id === myself?.id}
          username={player.username}
          avatarIdx={player.avatarId}
          score={player.score ?? 0}
          isHost={hostId === player.id}
          hostParticipating={gameCategory === "general"}
          chatMessage={shouldShow && lastUserMessage?.author === player.username ? lastUserMessage.msg : undefined}
        />
      ))}
    </div>
  );
}
