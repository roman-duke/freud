import type { RefObject } from "react";
import Pencil from "@/assets/icons/pencil-tool.png";

export function LinarovControls({
  linarovState,
  fileInputRef,
  onImageSelect,
  onBackToManual,
  onProcessImage,
  imageSrc,
  revealMode,
}: {
  linarovState: "idle" | "selecting" | "processing" | "ready" | "revealing";
  fileInputRef: RefObject<HTMLInputElement | null>;
  onImageSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBackToManual: () => void;
  onProcessImage: () => void;
  imageSrc: string | null;
  revealMode: "linarov" | "pixel";
}) {
  const isImageSelected = linarovState === "selecting" && imageSrc;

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
        disabled={!isImageSelected}
        className={`basis-1/2 w-full py-3 font-bold ${
          isImageSelected
            ? "bg-[#1D9E75] text-white cursor-pointer"
            : "bg-gray-600 text-gray-400 cursor-not-allowed"
        }`}
        onClick={onProcessImage}
      >
        {!isImageSelected
          ? "Waiting for image..."
          : revealMode === "linarov"
            ? "Start edge reveal"
            : "Start pixel reveal"}
      </button>
    </div>
  );
}
