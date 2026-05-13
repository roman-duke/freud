import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import type { Question } from "@/features/game-room/lib/schema";
import { useState, useEffect } from "react";

export function TrueFalseQuestion({
  tfQ,
  currRound,
}: {
  currRound: number;
  tfQ: Extract<Question, { type: "T/F" }>;
}) {
  const { send } = useWS();
  const { myself } = usePlayers();
  const { roomCode } = useRoom();
  const [selectedOption, setSelectedOption] = useState<boolean>();

  useEffect(() => {
    if (selectedOption === undefined || !myself) return;

    // Send the selected answer to the server for grading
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
        <span className="text-accent">Question:</span> {tfQ.description}
      </h1>
      <ul className="space-y-1.5">
        <li>
          <label className="flex gap-x-1 items-center">
            <input
              type="checkbox"
              checked={selectedOption === true}
              onChange={() => {
                // Once user has already selected an option, prevent any further
                // changes
                if (selectedOption !== undefined) return;
                setSelectedOption(true);
              }}
            />
            True
          </label>
        </li>

        <li>
          <label className="flex gap-x-1 items-center">
            <input
              type="checkbox"
              checked={selectedOption === false}
              onChange={() => {
                // Once user has already selected an option, prevent any further
                // changes
                if (selectedOption !== undefined) return;
                setSelectedOption(false);
              }}
            />
            False
          </label>
        </li>
      </ul>
    </>
  );
}
