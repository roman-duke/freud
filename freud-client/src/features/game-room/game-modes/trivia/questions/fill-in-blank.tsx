import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import type { Question } from "@/features/game-room/lib/schema";
import { useState } from "react";

export function FillInBlankQuestion({
  fibQ,
  currRound,
}: {
  currRound: number;
  fibQ: Extract<Question, { type: "fillInBlank" }>;
}) {
  const { send } = useWS();
  const { myself } = usePlayers();
  const { roomCode } = useRoom();

  // Allow user to submit only once
  const [hasSubmitted, setHasSubmitted] = useState(false);

  return (
    <>
      <h1 className="text-lg text-surface">
        <span className="text-accent">Question:</span> {fibQ.description}
      </h1>

      <input
        autoFocus
        enterKeyHint="send"
        className="mt-5 border-b text-center w-full outline-0"
        placeholder="Enter answer here..."
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();

            // Prevent empty strings from being sent to the server
            if (!e.currentTarget.value || hasSubmitted) return;
            if (!myself) return;

            send({
              type: "game",
              body: {
                type: "submitAnswer",
                payload: {
                  playerId: myself.id,
                  round: currRound - 1,
                  roomId: roomCode,
                  answer: e.currentTarget.value,
                },
              },
            });

            setHasSubmitted(true);
          }
        }}
      />
    </>
  );
}
