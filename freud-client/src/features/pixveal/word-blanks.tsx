import type { CSSProperties } from "react";

// Blanks driven by per-word `segments` (e.g. "statue of liberty" → [6, 2, 7]),
// mirroring the game's roundWordLength contract so multi-word answers keep their
// spaces. The guess is a single flat stream of letters (the on-screen keyboard
// has no space key) that flows left-to-right across the word groups; each group
// gets a wider gap between it and the next to read as a space.
export function WordBlanks({
  segments,
  guess,
  answerLetters,
  revealed,
  status,
}: {
  segments: number[];
  guess: string[];
  answerLetters: string[];
  revealed: boolean;
  status: "playing" | "won" | "lost";
}) {
  // Flat index where each word group starts, so a cell can map back to its
  // position in the single guess stream.
  const starts: number[] = [];
  segments.reduce((acc, len) => {
    starts.push(acc);
    return acc + len;
  }, 0);

  const colour =
    status === "won"
      ? "text-success"
      : status === "lost"
        ? "text-failure"
        : "text-text-primary";

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
      {segments.map((len, groupIdx) => (
        <div key={groupIdx} className="flex gap-1.5">
          {Array.from({ length: len }, (_, i) => {
            const flatIdx = starts[groupIdx] + i;
            const char = revealed
              ? answerLetters[flatIdx]
              : (guess[flatIdx] ?? "");
            const active = !revealed && flatIdx === guess.length;

            return (
              <div
                key={i}
                style={active ? PULSE : undefined}
                className={`flex h-11 w-9 items-center justify-center text-2xl uppercase md:h-12 md:w-10 md:text-3xl ${
                  char ? "bg-surface" : "bg-surface/40"
                } ${active ? "accent-pixel-border" : "r-pixel-border"} ${colour}`}
              >
                {char}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

const PULSE: CSSProperties = { animation: "logo-glow 1.4s ease-in-out infinite" };
