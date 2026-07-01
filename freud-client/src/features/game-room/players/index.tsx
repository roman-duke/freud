import { Player } from "./player";
import { useEffect, useRef, useState } from "react";
import { useRoom } from "@/app/context/room-context";
import { usePlayers } from "@/app/context/player-context";
import { useChat } from "@/app/context/chat-context";
import { computeRanks } from "@/utils";

export function PlayersList() {
  const { messages } = useChat();
  const { gameCategory, isMobile } = useRoom();
  const { myself, hostId, roomPlayers } = usePlayers();
  const playerCardRef = useRef<HTMLDivElement>(null);
  const playersListRef = useRef<HTMLDivElement>(null);
  const [activePage, setActivePage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [maxP, setMaxP] = useState(1);

  const startIdx = activePage * maxP;
  const endIdx = activePage * maxP + maxP;

  const lastMessage = messages.filter((m) => m.type === "userMessage").at(-1);

  // Rank is computed over the whole roster (not just the visible page). When the
  // host isn't participating (non-general categories) they hold no score, so we
  // leave them out of the ranking and their badge stays blank.
  const hostParticipating = gameCategory === "general";
  const ranks = computeRanks(
    (hostParticipating
      ? roomPlayers
      : roomPlayers.filter((p) => p.id !== hostId)
    ).map((p) => ({ id: p.id, score: p.score ?? 0 })),
  );

  useEffect(() => {
    if (isMobile) return;

    const playersListElem = playersListRef.current;
    const playerCardElem = playerCardRef.current;

    if (!playerCardElem || !playersListElem) return;

    const containerHeight = playersListElem.getBoundingClientRect().height;
    // This is being hardcoded here because the "gap-y-2" property (which is 8px)
    // also adds to the apparent card height.
    const gap = 8;
    const apparentCardHeight =
      playerCardElem.getBoundingClientRect().height + gap;

    const maxPlayersCardPerPage = (containerHeight / apparentCardHeight) | 0;
    setMaxP(maxPlayersCardPerPage);

    const pages =
      ((roomPlayers.length + maxPlayersCardPerPage - 1) /
        maxPlayersCardPerPage) |
      0;

    setTotalPages(pages);
  }, [roomPlayers, isMobile]);

  return (
    <div
      ref={playersListRef}
      className={`[grid-area:players] flex flex-col gap-y-0.5 md:gap-y-2 players-list ${isMobile ? "hide-native-scrollbar" : ""}`}
    >
      {(isMobile ? roomPlayers : roomPlayers.slice(startIdx, endIdx)).map((player) => (
        <Player
          ref={playerCardRef}
          key={player.id}
          isMyself={player.id === myself?.id}
          username={player.username}
          avatarIdx={player.avatarId}
          score={player.score ?? 0}
          rank={ranks.get(player.id) ?? null}
          isHost={hostId === player.id}
          hostParticipating={hostParticipating}
          chatMessage={
            lastMessage?.playerId === player.id && !isMobile
              ? lastMessage
              : undefined
          }
        />
      ))}

      {(!isMobile && totalPages > 1) && (
        <div className="flex items-center justify-center gap-x-1 mt-auto py-1">
          <button
            onClick={() => setActivePage((p) => Math.max(0, p - 1))}
            disabled={activePage === 0}
            className="px-1 cursor-pointer disabled:opacity-30 disabled:cursor-default text-accent text-xl"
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
            onClick={() =>
              setActivePage((p) => Math.min(totalPages - 1, p + 1))
            }
            disabled={activePage === totalPages - 1}
            className="px-1 cursor-pointer disabled:opacity-30 disabled:cursor-default text-accent text-xl"
          >
            {">"}
          </button>
        </div>
      )}
    </div>
  );
}
