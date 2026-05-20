import { useState } from "react";
import { useNavigation } from "@/hooks/prev-route";

type GameModeFilter = "any" | "trivia" | "pictionary";

export default function QuickPlay() {
  const { goBack } = useNavigation();
  const [filter, setFilter] = useState<GameModeFilter>("any");

  const filters: { value: GameModeFilter; label: string }[] = [
    { value: "any", label: "Any" },
    { value: "trivia", label: "Trivia" },
    { value: "pictionary", label: "Draw & Guess" },
  ];

  return (
    <div className="pixelated-border font-vt p-6 px-4 space-y-5 mt-5 w-[80%] max-w-110 text-center">
      <p className="text-xl text-surface-2/80">Game Mode</p>

      <div className="flex gap-x-3">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`flex-1 text-base py-2 cursor-pointer ${
              filter === f.value
                ? "bg-accent shadow-[4px_4px_0px_black]"
                : "bg-surface brightness-150 text-surface-2 shadow-[4px_4px_0px_black]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <button
        disabled
        className="w-full text-xl py-2 bg-surface brightness-150 text-surface-2 pixelated-border opacity-50 cursor-not-allowed"
      >
        Coming Soon
      </button>

      <button
        onClick={() => goBack()}
        className="font-vt text-xl text-surface-2/80 cursor-pointer"
      >
        Back
      </button>
    </div>
  );
}
