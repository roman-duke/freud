import { useRef } from "react";
import { toOrdinal } from "@/utils";
import type { Player } from "@/types/game-actions";
import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { play } from "@/features/home/hooks/sound-effects";

export function FinalLeaderboard({ players }: { players: Player[] }) {
  const { hostId, myself } = usePlayers();
  const { roomCode, gameCategory } = useRoom();
  const { send, disconnect } = useWS();
  const isHost = myself?.id === hostId;
  const eligiblePlayersRef = useRef(
    gameCategory === "general"
      ? players
      : players.filter((player) => player.id !== hostId),
  );
  const sortedPlayers = [...eligiblePlayersRef.current].sort(
    (a, b) => b.score - a.score,
  );
  const lastPlace = sortedPlayers[sortedPlayers.length - 1];

  const getAnimationConfig = (index: number, total: number) => {
    const isWinner = index === 0;
    const isFraud = index === total - 1;

    // Duration: winner 3s, fraud 2s, everyone else 0.4s
    const duration = isWinner ? 3 : isFraud ? 2 : 0.4;

    // Calculate delay: sum of all previous durations
    let delay = 0;
    for (let i = 0; i < index; i++) {
      const prevIsWinner = i === 0;
      delay += prevIsWinner ? 3 : 0.4;
      // const prevIsFraud = i === total - 1;
    }

    return { duration, delay };
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 items-center p-3 px-6 overflow-scroll">
      <div className="text-center">
        <h2 className="font-ps2p">Game over!</h2>
        <p className="text-xl">Final standings</p>
      </div>

      <ul className="w-full space-y-2 text-lg leading-tight h-60 overflow-y-auto">
        {sortedPlayers.map((player, index) => {
          const { duration, delay } = getAnimationConfig(
            index,
            sortedPlayers.length,
          );

          return (
            <li
              key={player.id}
              className={`flex justify-between border px-2 py-0.5 ${player.id === lastPlace.id ? "text-failure" : ""} ${index === 0 ? "text-success" : ""}`}
              style={{
                animation: `slideUp ${duration}s ease-out ${delay}s both`,
              }}
              onAnimationStart={() => {
                // During the animation, play necessary sound effects
                if (index === 0) {
                  play("gameWinner");
                } else if (index === sortedPlayers.length - 1) {
                  play("gameLoser");
                }
              }}
              onAnimationEnd={() => {
                // On animation end, play the fraud reveal sound effect for the loser
                if (
                  sortedPlayers.length !== 1 &&
                  index === sortedPlayers.length - 1
                ) {
                  setTimeout(() => {
                    play("fraudReveal");
                  }, 500);
                }
              }}
            >
              <div className="flex gap-x-1">
                <div className="rank-badge w-5">
                  {index === 0 ? (
                    "★"
                  ) : lastPlace.id !== player.id ? (
                    `#${index + 1}`
                  ) : (
                    <div className="h-5 py-2">
                      <img className="p-2 object-cover skull-filter" />
                    </div>
                  )}
                </div>

                <div className="">
                  <p className="">{player.username}</p>
                  <p className="">
                    {player.id === lastPlace.id && sortedPlayers.length !== 1
                      ? "FRAUD DETECTED"
                      : `${toOrdinal(index + 1)} place`}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="">{player.score}</p>
                <p className="score-label">
                  {player.id === lastPlace.id ? "oof points" : "points"}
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
