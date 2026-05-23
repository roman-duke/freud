import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useEffect, useRef, useState } from "react";
import { Player } from "./player";

export function PlayersList() {
  const { gameCategory } = useRoom();
  const { myself, hostId, roomPlayers } = usePlayers();
  const playerCardRef = useRef<HTMLDivElement>(null);
  const playersListRef = useRef<HTMLDivElement>(null);
  const [activePage, setActivePage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [maxP, setMaxP] = useState(1);

  const startIdx = activePage * maxP;
  const endIdx = activePage * maxP + maxP;

  console.log(totalPages);

  console.log(maxP);

  useEffect(() => {
    const playersListElem = playersListRef.current;
    const playerCardElem = playerCardRef.current;

    if (!playerCardElem || !playersListElem) return;

    const containerHeight = playersListElem.getBoundingClientRect().height;
    const cardHeight = playerCardElem.getBoundingClientRect().height;

    console.log("Container height", containerHeight);
    console.log("Card Height", cardHeight);

    const maxPlayersCardPerPage = (containerHeight / cardHeight) | 0;
    setMaxP(maxPlayersCardPerPage);

    const pages =
      ((roomPlayers.length + maxPlayersCardPerPage - 1) /
        maxPlayersCardPerPage) |
      0;

      console.log("I got here bro!")

    setTotalPages(pages);
  }, [roomPlayers]);

  return (
    <div
      ref={playersListRef}
      className="[grid-area:players] flex flex-col gap-y-0.5 md:gap-y-2 players-list hide-native-scrollbar"
    >
      {roomPlayers.slice(startIdx, endIdx).map((player) => (
        <Player
          ref={playerCardRef}
          key={player.id}
          isMyself={player.id === myself?.id}
          username={player.username}
          avatarIdx={player.avatarId}
          score={player.score ?? 0}
          isHost={hostId === player.id}
          hostParticipating={gameCategory === "general"}
        />
      ))}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-x-1 mt-auto py-1">
          <button
            onClick={() => setActivePage((p) => Math.max(0, p - 1))}
            disabled={activePage === 0}
            className="px-1 cursor-pointer disabled:opacity-30 disabled:cursor-default"
          >
            {"<"}
          </button>

          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setActivePage(i)}
              className={`size-3 border border-text-secondary cursor-pointer ${activePage === i ? "bg-accent" : ""}`}
            />
          ))}

          <button
            onClick={() => setActivePage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={activePage === totalPages - 1}
            className="px-1 cursor-pointer disabled:opacity-30 disabled:cursor-default"
          >
            {">"}
          </button>
        </div>
      )}
    </div>
  );
}
