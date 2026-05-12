import Clock from "@/assets/icons/clock.png";
import { useWS } from "@/app/context/socket-context";
import { useRoom } from "@/app/context/room-context";
import { usePlayers } from "@/app/context/player-context";
import { play, stop } from "@/features/home/hooks/sound-effects";
import { SettingsModal } from "@/components/ui/settings-modal";
import { useState, useEffect, useRef, useCallback } from "react";

export function GameStatus() {
  const { subscribe } = useWS();
  const { roomState } = useRoom();
  const { playerRole } = usePlayers();
  const [showSettings, setShowSettings] = useState(false);
  const [gameStatus, setGameStatus] = useState<"idle" | "active" | "finished">(
    "idle",
  );

  const isSetupPhase = roomState === "setup" || roomState === "config";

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

      {/* Settings gear — visible to everyone during setup/config */}
      {isSetupPhase && (
        <svg
          onClick={() => setShowSettings(true)}
          className="size-6 md:size-7 cursor-pointer animate-jitter"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z" />
        </svg>
      )}

      {showSettings && (
        <SettingsModal
          isHost={playerRole === "host"}
          onClose={() => setShowSettings(false)}
        />
      )}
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
