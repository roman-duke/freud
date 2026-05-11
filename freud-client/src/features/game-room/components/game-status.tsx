import Clock from "@/assets/icons/clock.png";
import { useWS } from "@/app/context/socket-context";
import { play, stop } from "@/features/home/hooks/sound-effects";
import { useState, useEffect, useRef, useCallback } from "react";

export function GameStatus() {
  const { subscribe } = useWS();
  const [gameStatus, setGameStatus] = useState<"idle" | "active" | "finished">(
    "idle",
  );

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roundIntro") {
        setGameStatus("active");
      } else if (data.type === "gameOver") {
        setGameStatus("finished");
      }
    });
  }, [subscribe]);

  return (
    <div className="relative [grid-area:status] flex justify-between items-center bg-surface-2 room-pixelated-border px-2.5">
      <div className="flex flex-col md:flex-row md:gap-2 items-center">
        {/* Timer */}
        <Timer />

        <h2 className="md:text-xl">Friend or Fraud?</h2>
      </div>

      {/* Room status */}
      <span className="absolute left-1/2 -translate-x-1/2 text-lg md:text-2xl uppercase text-text-secondary">
        {gameStatus}
      </span>

      {/* Settings (but this is currently dummy for now) */}
    </div>
  );
}

function Timer() {
  const { subscribe } = useWS();
  const [timeCount, setTimeCount] = useState(0);
  const timeoutRef = useRef<number | undefined>(undefined);

  const decreaseTime = () => {
    setTimeCount((prev) => (prev > 0 ? prev - 1 : 0));
  };

  useEffect(() => {
    if (timeCount > 0) {
      // Play the sound when timer gets to 10
      if (timeCount === 10) {
        play("tickTock");
      }

      timeoutRef.current = setTimeout(decreaseTime, 1000);
    }

    return () => clearTimeout(timeoutRef.current);
  }, [timeCount]);

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roundQuestion") {
        const maxTime = data.payload.question.timeLimit / 1000;
        setTimeCount(maxTime);
      } else if (data.type === "roundOutro") {
        // Stop the tick tock if the round is over (by natural means or by everyone answering on time)
        stop("tickTock");
        clearTimeout(timeoutRef.current);
      }
    });
  }, [subscribe]);

  const pad = useCallback(
    (n: number): string => String(n).padStart(2, "0"),
    [],
  );

  return (
    <div className="relative flex justify-center items-center">
      <img src={Clock} className="size-8 md:size-10 animate-jitter" />

      <div className="flex items-center justify-center absolute size-5 md:size-6.5 translate-x-px translate-y-px rounded-full bg-white text-sm md:text-base">
        {pad(timeCount)}
      </div>
    </div>
  );
}
