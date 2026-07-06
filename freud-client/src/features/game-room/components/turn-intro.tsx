import { useEffect } from "react";

// The role-aware intro screen shown to everyone in the game room
// Ideally, there would be no need for a onDone callback. This would
// just be hidden on the next server event. But I have chosen this
// route just for exploration purposes.
export function TurnIntro({
  isDrawer,
  isPersonal,
  word,
  drawerName,
  delay,
  onDone,
}: {
  isDrawer: boolean;
  isPersonal: boolean;
  word: string | null;
  drawerName: string;
  delay: number;
  onDone: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onDone, delay);
    return () => clearTimeout(timer);
  }, [delay]);

  if (isDrawer) {
    const revealWord = word ?? "";
    const headline = isPersonal ? "TIME TO DRAW!" : "YOUR TURN!";
    return (
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-y-8 bg-white text-center">
        <span
          className="font-ps2p text-4xl md:text-5xl text-accent"
          style={{ animation: "pop-in 0.45s ease-out both" }}
        >
          {headline}
        </span>

        <div className="flex flex-col items-center gap-y-4">
          <span
            className="font-ps2p text-xs md:text-sm text-[#4A4A4A]"
            style={{ animation: "fade-in 0.3s 0.4s ease-out both" }}
          >
            Your word is
          </span>
          <span
            // Fluid size: the typewriter keeps the word on one line (nowrap) and
            // is center-anchored, so a fixed size clips long words on narrow
            // screens. Scale with the viewport, capped at the desktop text-4xl.
            className="inline-block overflow-hidden whitespace-nowrap border-r-4 border-accent mx-auto text-[clamp(1.1rem,6vw,2.25rem)] font-bold tracking-wide text-[#1A1A1A]"
            style={{
              animation: `word-reveal 0.8s steps(${Math.max(
                revealWord.length,
                1,
              )}, end) 0.6s both, blink 0.4s step-end 0.6s 6`,
            }}
          >
            {revealWord}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center px-6 bg-surface/90 text-center">
      <div
        className="flex flex-col items-center gap-y-2"
        style={{ animation: "pop-in 0.4s ease-out both" }}
      >
        {/* Name on its own line so its length never reflows the phrase below. */}
        <span className="font-ps2p text-base md:text-2xl text-accent wrap-break-word">
          {drawerName}
        </span>
        <span className="font-ps2p text-sm md:text-lg text-text-primary">
          is about to draw
          {/* Fixed width so the cycling dots don't re-center the line. */}
          <span className="animate-ellipsis inline-block w-[3ch] text-left" />
        </span>
      </div>
    </div>
  );
}
