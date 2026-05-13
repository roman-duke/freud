import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import type { Question } from "@/features/game-room/lib/schema";
import { useState, useEffect } from "react";

export function MultipleChoiceQuestion({
  mcq,
  currRound,
}: {
  currRound: number;
  mcq: Extract<Question, { type: "multipleChoice" }>;
}) {
  const { send } = useWS();
  const { myself } = usePlayers();
  const { roomCode } = useRoom();
  const [selectedOption, setSelectedOption] = useState<number>();

  useEffect(() => {
    if (selectedOption === undefined) return;
    if (!myself) return;

    send({
      type: "game",
      body: {
        type: "submitAnswer",
        payload: {
          playerId: myself.id,
          round: currRound - 1,
          roomId: roomCode,
          answer: selectedOption,
        },
      },
    });
  }, [selectedOption]);

  return (
    <>
      <h1 className="text-lg text-surface">
        <span className="text-accent">Question:</span> {mcq.description}
      </h1>
      <ul className="space-y-1.5">
        {mcq.options.map((option, idx) => (
          <li key={`${option}-${idx}`}>
            <label className="flex gap-x-1 items-center">
              <input
                type="checkbox"
                checked={idx === selectedOption}
                onChange={() => {
                  // Once user has already selected an option, prevent any further
                  // changes
                  if (selectedOption) return;
                  setSelectedOption(idx);
                }}
              />
              {option}
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
