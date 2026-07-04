import type { RefObject } from "react";
import { MAX_UPLOAD_MB } from "../../../constants";

export function LinarovUpload({
  linarovState,
  fileInputRef,
  imagePreview,
}: {
  linarovState: "idle" | "selecting" | "processing" | "ready" | "tracing";
  fileInputRef: RefObject<HTMLInputElement | null>;
  imagePreview: string | null;
}) {
  const isProcessing = linarovState === "processing";

  return (
    <div
      onClick={() => !isProcessing && fileInputRef.current?.click()}
      className={`absolute inset-0 overflow-hidden flex flex-col items-center justify-center border-2 border-dashed rounded ${
        imagePreview
          ? "border-[#1D9E75]"
          : isProcessing
            ? "border-gray-400 bg-gray-100/10 cursor-pointer"
            : "border-[#1D9E75] bg-[#E1F5EE]/10 cursor-pointer"
      }`}
    >
      {imagePreview ? (
        <>
          <img
            src={imagePreview}
            alt="Upload preview"
            className="w-full h-full object-cover"
          />
          {isProcessing && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <p className="text-white font-bold">Processing image...</p>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="relative flex items-center justify-center mb-3">
            <div className="w-8 h-1 bg-[#1D9E75] rounded-full absolute" />
            <div className="w-1 h-8 bg-[#1D9E75] rounded-full" />
          </div>
          <p className="text-[#1D9E75] text-lg font-bold">
            Tap to upload photo
          </p>
          <p className="text-[#1D9E75]/60 mt-1">We'll extract the edges!</p>
          <p className="text-[#1D9E75]/60 mt-1 text-sm">
            Max size: {MAX_UPLOAD_MB}MB
          </p>
        </>
      )}
    </div>
  );
}
