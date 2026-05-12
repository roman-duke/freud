import type { RefObject } from "react";
import Pencil from "@/assets/icons/pencil-tool.png";

export function LinarovControls({
  linarovState,
  fileInputRef,
  onImageSelect,
  onBackToManual,
  onImageProcessed,
}: {
  linarovState: "idle" | "processing" | "ready" | "tracing";
  fileInputRef: RefObject<HTMLInputElement | null>;
  onImageSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBackToManual: () => void;
  onImageProcessed: () => void;
}) {
  return (
    <div className="flex">
      <div className="border basis-1/2 px-5 py-2 gap-x-2 flex items-center">
        <button
          onClick={onBackToManual}
          className="text-left capitalize cursor-pointer"
        >
          &lt; draw manually
        </button>
        <img src={Pencil} className="size-5 -rotate-10 animate-jitter" />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={onImageSelect}
        className="hidden"
      />

      <button
        disabled={linarovState !== "ready"}
        className={`basis-1/2 w-full py-3 font-bold ${
          linarovState === "ready"
            ? "bg-[#1D9E75] text-white cursor-pointer"
            : "bg-gray-600 text-gray-400 cursor-not-allowed"
        }`}
        onClick={onImageProcessed}
      >
        {linarovState === "processing"
          ? "Processing..."
          : linarovState === "ready"
            ? "Start edge reveal"
            : "Waiting for image..."}
      </button>
    </div>
  );
}
