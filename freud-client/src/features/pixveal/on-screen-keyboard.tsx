// On-screen keyboard — Pixveal on mobile does not rely on tha native keyboard
// Each row is just an array of key labels; we map over them and wire an onClick
// ENTER and DEL are the two "action" keys and render a bit wider.

import BackspaceIcon from "@/assets/icons/backspace.png";

const ROWS: string[][] = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "DEL"],
];

export type KeyPress = string; // a single letter, or "ENTER" / "DEL"

export default function OnScreenKeyboard({
  onKey,
  disabled = false,
}: {
  onKey: (key: KeyPress) => void;
  disabled?: boolean;
}) {
  return (
    <div className="w-full max-w-lg select-none space-y-1.5">
      {ROWS.map((row, i) => (
        <div key={i} className="flex justify-center gap-1 md:gap-1.5">
          {row.map((key) => {
            const isAction = key === "ENTER" || key === "DEL";
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => onKey(key)}
                aria-label={key === "DEL" ? "Delete" : key}
                className={`group flex h-11 items-center justify-center bg-surface uppercase text-text-primary transition-colors r-pixel-border hover:bg-accent hover:text-black disabled:pointer-events-none disabled:opacity-50 active:translate-y-px md:h-14 ${
                  isAction
                    ? "shrink-0 px-2.5 text-[0.55rem] md:px-3 md:text-[0.65rem] font-ps2p"
                    : "w-8 shrink-0 text-lg md:w-11 md:text-2xl"
                }`}
              >
                {key === "DEL" ? (
                  <img
                    src={BackspaceIcon}
                    alt="Delete"
                    className="size-5 object-contain brightness-0 invert group-hover:invert-0 md:size-6"
                  />
                ) : (
                  key
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
