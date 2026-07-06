import Clock from "@/assets/icons/clock.png";
import { useWS } from "@/app/context/socket-context";
import { useRoom } from "@/app/context/room-context";
import { usePlayers } from "@/app/context/player-context";
import { play, stop } from "@/features/home/hooks/sound-effects";
import { SettingsModal } from "@/components/ui/settings-modal";
import { LeaveRoomModal } from "@/components/ui/notification-modal";
import { useState, useEffect, useRef, useCallback } from "react";

export function GameStatus() {
  const { subscribe, disconnect } = useWS();
  const { roomState } = useRoom();
  const { myself } = usePlayers();
  const [showSettings, setShowSettings] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [gameStatus, setGameStatus] = useState<"idle" | "active" | "finished">(
    "idle",
  );
  // The word the current drawer must draw. Only the drawer sees this because they
  // are the only ones that see the "roundWord".
  const [drawWord, setDrawWord] = useState<string | null>(null);

  const isSetupPhase = roomState === "setup" || roomState === "config";

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roundIntro") {
        setGameStatus("active");
        setDrawWord(null);
      } else if (data.type === "roundWord") {
        setDrawWord(data.payload.word);
      } else if (data.type === "roundOutro") {
        setDrawWord(null);
      } else if (data.type === "gameOver") {
        setGameStatus("finished");
        setDrawWord(null);
      } else if (data.type === "roomReset") {
        setGameStatus("idle");
        setDrawWord(null);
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

      {drawWord ? (
        <span
          title={drawWord}
          className="absolute left-1/2 -translate-x-1/2 max-w-[45%] truncate text-lg md:text-2xl uppercase text-accent"
        >
          {drawWord}
        </span>
      ) : (
        <span className="absolute left-1/2 -translate-x-1/2 text-lg md:text-2xl uppercase text-text-secondary">
          {gameStatus}
        </span>
      )}

      <div className="flex items-center gap-2">
        {/* Settings gear — visible to everyone during setup/config */}
        {isSetupPhase && (
          <div className="animate-jitter">
            <svg
              onClick={() => setShowSettings(true)}
              className="size-6 md:size-7 cursor-pointer"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z" />
            </svg>
          </div>
        )}

        <div className="animate-jitter">
          {/* Leave room */}
          <svg
            onClick={() => setShowLeaveConfirm(true)}
            className="size-6 md:size-7 cursor-pointer"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5a2 2 0 0 0-2 2v4h2V5h14v14H5v-4H3v4a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />
          </svg>
        </div>
      </div>

      {showSettings && (
        <SettingsModal
          isHost={myself?.role === "host"}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showLeaveConfirm && (
        <LeaveRoomModal
          onClose={() => setShowLeaveConfirm(false)}
          onConfirm={disconnect}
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
      // Play the sound when timer gets to 10. Track the source so a later
      // stop("tickTock") on roundOutro can actually halt it — an untracked
      // source can't be stopped and would ring out past the round's end.
      if (timeCount === 10) {
        play("tickTock", { shouldTrack: true });
      }

      timeoutRef.current = setTimeout(decreaseTime, 1000);
    }

    return () => clearTimeout(timeoutRef.current);
  }, [timeCount]);

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roundQuestion" || data.type === "roundWordLength") {
        let maxTime = 0;
        if (data.type === "roundQuestion") {
          // A late-joiner resync carries remainingMs so the countdown resumes
          // partway through; a normal round start omits it and uses the full limit.
          const ms =
            data.payload.remainingMs ?? data.payload.question.timeLimit;
          maxTime = Math.ceil(ms / 1000);
        } else {
          maxTime = data.payload.drawTime / 1000;
        }
        setTimeCount(maxTime);
      } else if (data.type === "roundOutro") {
        // Stop the tick tock if the round is over (by natural means or by everyone answering on time)
        stop("tickTock");
        clearTimeout(timeoutRef.current);
        // Reset to 0 rather than leaving the count frozen. The outro lands right
        // on top of the final "1 -> 0" tick and clearTimeout would otherwise
        // cancel it, stranding the display at "01". Driving it to 0 also means
        // the next round always sets 0 -> maxTime (no equal-value bailout).
        setTimeCount(0);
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
        {timeCount > 0 ? pad(timeCount) : ":"}
      </div>
    </div>
  );
}
