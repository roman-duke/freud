import { useEffect, useRef, useState } from "react";
import { computeRanks, toOrdinal } from "@/utils";
import type { Player } from "@/types/game-actions";
import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { play } from "@/features/home/hooks/sound-effects";

// Reveal pacing (ms). The winner is the opener; the drama builds downward and
// the fraud is exposed last, so the longest holds sit around the final row.
const INITIAL_DELAY = 400; // beat before the winner lights up
const WINNER_DWELL = 1300; // linger on the winner before dropping into the pack
const MIDDLE_STEP = 550; // gap between ordinary rows
const SUSPENSE_HOLD = 1600; // silence right before the fraud is revealed
const FRAUD_SOUND_GAP = 700; // gameLoser -> fraudReveal spacing

export function FinalLeaderboard({ players }: { players: Player[] }) {
  const { hostId, myself } = usePlayers();
  const { roomCode, gameCategory } = useRoom();
  const { send, disconnect } = useWS();
  const isHost = myself?.id === hostId;

  // Freeze the standings at mount so late score echoes can't reshuffle the
  // reveal mid-animation. A non-participating host is excluded from the board.
  const sortedPlayersRef = useRef(
    [
      ...(gameCategory === "general"
        ? players
        : players.filter((player) => player.id !== hostId)),
    ].sort((a, b) => b.score - a.score),
  );
  const sortedPlayers = sortedPlayersRef.current;
  const lastIndex = sortedPlayers.length - 1;

  // Tie-aware ranks so equal scores share a position (see computeRanks).
  const ranks = computeRanks(
    sortedPlayers.map((p) => ({ id: p.id, score: p.score })),
  );

  // How many rows (top-down) are currently uncovered.
  const [revealedCount, setRevealedCount] = useState(0);

  // Per-row elements so the reveal can follow itself down into the overflow —
  // otherwise the fraud (bottom row) would be exposed below the fold.
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (revealedCount === 0) return;
    rowRefs.current[revealedCount - 1]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [revealedCount]);

  useEffect(() => {
    const timers: number[] = [];
    let elapsed = 0;

    sortedPlayers.forEach((_, i) => {
      // Delay before uncovering row i, front-loaded onto the winner and the
      // fraud so those two rows get room to breathe.
      if (i === 0) elapsed += INITIAL_DELAY;
      else if (i === lastIndex && lastIndex > 0) elapsed += SUSPENSE_HOLD;
      else if (i === 1) elapsed += WINNER_DWELL;
      else elapsed += MIDDLE_STEP;

      const id = window.setTimeout(() => {
        setRevealedCount(i + 1);

        if (i === 0) {
          play("gameWinner");
        } else if (i === lastIndex && lastIndex > 0) {
          // The finale: the fraud is exposed.
          play("gameLoser");
          const f = window.setTimeout(
            () => play("fraudReveal"),
            FRAUD_SOUND_GAP,
          );
          timers.push(f);
        }
      }, elapsed);

      timers.push(id);
    });

    return () => timers.forEach(clearTimeout);
    // sortedPlayers is frozen in a ref, so this runs exactly once.
  }, [sortedPlayers, lastIndex]);

  return (
    <div className="flex flex-col flex-1 min-h-0 items-center p-3 px-6 overflow-scroll">
      <div className="text-center">
        <h2 className="font-ps2p">Game over!</h2>
        <p className="text-xl">Final standings</p>
      </div>

      <ul className="w-full space-y-2 text-lg leading-tight h-60 overflow-y-auto">
        {sortedPlayers.map((player, index) => {
          const revealed = index < revealedCount;
          const rank = ranks.get(player.id) ?? index + 1;
          const isWinner = index === 0;
          const isFraud = lastIndex > 0 && index === lastIndex;

          // Entry animation per role, applied only once the row is uncovered.
          const entryAnimation = !revealed
            ? undefined
            : isWinner
              ? "pop-in 0.5s ease-out both"
              : isFraud
                ? "shake 0.4s ease-in-out both"
                : "slideUp 0.4s ease-out both";

          return (
            <li
              key={player.id}
              ref={(el) => {
                rowRefs.current[index] = el;
              }}
              className={`flex justify-between border px-2 py-0.5 transition-opacity ${
                revealed ? "opacity-100" : "opacity-40"
              } ${revealed && isWinner ? "text-success" : ""} ${
                revealed && isFraud ? "text-failure border-failure" : ""
              }`}
              style={entryAnimation ? { animation: entryAnimation } : undefined}
            >
              <div className="flex gap-x-1">
                <div className="rank-badge flex w-5 items-center justify-center">
                  {!revealed ? (
                    "?"
                  ) : isFraud ? (
                    <div className="skull-filter size-5" />
                  ) : rank === 1 ? (
                    "★"
                  ) : (
                    `#${rank}`
                  )}
                </div>

                <div>
                  <p>{revealed ? player.username : "???"}</p>
                  <p>
                    {!revealed
                      ? " "
                      : isFraud
                        ? "FRAUD DETECTED"
                        : `${toOrdinal(rank)} place`}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p>{revealed ? player.score : "??"}</p>
                <p className="score-label">
                  {revealed && isFraud ? "oof points" : "points"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 mb-3 space-x-2">
        {isHost && (
          <button
            className="bg-accent p-1 px-3"
            onClick={() =>
              send({
                type: "game",
                body: {
                  type: "resetRoom",
                  payload: { roomId: roomCode },
                },
              })
            }
          >
            Play again
          </button>
        )}
        <button
          className="bg-surface text-surface-2 p-1 px-3"
          onClick={disconnect}
        >
          Exit
        </button>
      </div>
    </div>
  );
}
