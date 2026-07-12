import { useEffect, useRef, useState } from "react";
import {
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MB,
} from "@/features/game-room/constants";
import { traceContours, type SketchResult } from "./trace";
import { renderPolaroidBlob } from "./polaroid";

// idle → processing (uploading) → ready (start button) → tracing → done
type Phase = "idle" | "processing" | "ready" | "tracing" | "done" | "error";

// Fixed internal resolution; the canvas is scaled down responsively via CSS.
const CANVAS_W = 900;
const CANVAS_H = 600;

const POLAROID_CAPTION = "Made with Linarov - playfreud.com";

// Ordinal suffix for a day of month: 1 → "1st", 2 → "2nd", 9 → "9th", 11 → "11th".
function ordinalDay(n: number): string {
  const teens = n % 100;
  if (teens >= 11 && teens <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

// Brand/signature line + a freshly-stamped date & time (e.g. "July 8th, 2026 at 8:45pm").
function buildPolaroidCaption() {
  const now = new Date();
  const month = now.toLocaleDateString("en-US", { month: "long" });
  // const time = now
  //   .toLocaleTimeString("en-US", {
  //     hour: "numeric",
  //     minute: "2-digit",
  //     hour12: true,
  //   })
  //   .replace(/\s/g, "")
  //   .toLowerCase(); // "8:45 PM" → "8:45pm"

  return {
    primary: POLAROID_CAPTION,
    secondary: `${month} ${ordinalDay(now.getDate())}, ${now.getFullYear()}`,
  };
}
const SHARE_URL = "https://linarov.com";
const SHARE_TEXT = `Have a look at this sketch I made with Linarov. Try yours too!`;

// navigator.share is mostly a mobile capability; feature-detect once to decide
// whether to even show a Share button (desktop falls back to Save).
const supportsShare = typeof navigator.share === "function";

// proxy to determine a "mobile" device
const isTouchDevice = window.matchMedia?.("(pointer: coarse)").matches ?? false;

export default function Linarov() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [sketch, setSketch] = useState<SketchResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showReveal, setShowReveal] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [polaroidBlob, setPolaroidBlob] = useState<Blob | null>(null);

  const revealSrc = sketch?.reveal_image
    ? sketch.reveal_image.startsWith("data:")
      ? sketch.reveal_image
      : `data:image/png;base64,${sketch.reveal_image}`
    : null;

  // Run the sketch animation once we're tracing and the canvas is mounted;
  // land on the polished reveal (if any) when it finishes.
  useEffect(() => {
    if (phase !== "tracing" || !sketch) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    return traceContours(canvas, sketch, {
      onComplete: () => {
        setPhase("done");
        if (sketch.reveal_image) setShowReveal(true);
      },
    });
  }, [phase, sketch]);

  // Release the object URL when it's replaced or the component unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Pre-render the branded polaroid the moment the sketch finishes. Share must
  // run inside the click's user-activation window, so we can't afford to render
  // on click — having the Blob ready keeps Save and Share instant.
  useEffect(() => {
    if (phase !== "done" || !revealSrc) {
      setPolaroidBlob(null);
      return;
    }

    let cancelled = false;
    renderPolaroidBlob(revealSrc, buildPolaroidCaption())
      .then((blob) => {
        if (!cancelled) setPolaroidBlob(blob);
      })
      .catch((err) => console.error("Polaroid render failed:", err));

    return () => {
      cancelled = true;
    };
  }, [phase, revealSrc]);

  const swapPreview = (url: string | null) => {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const reset = () => {
    setPhase("idle");
    setError(null);
    setSketch(null);
    setShowReveal(false);
    swapPreview(null);
  };

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      swapPreview(null);
      setError("That's not an image file.");
      setPhase("error");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      swapPreview(null);
      setError(`Image too large — max ${MAX_UPLOAD_MB}MB.`);
      setPhase("error");
      return;
    }

    setError(null);
    setSketch(null);
    setShowReveal(false);
    swapPreview(URL.createObjectURL(file));
    setPhase("processing");

    try {
      const formData = new FormData();
      formData.append("linarov-file", file);

      const baseUrl = import.meta.env.DEV
        ? import.meta.env.VITE_FREUD_API_URL
        : "";
      const res = await fetch(`${baseUrl}/api/images/sketch`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error(`Sketch request failed: ${res.status}`);

      const result: SketchResult = await res.json();
      setSketch(result);
      setPhase("ready");
    } catch (err) {
      console.error("Sketch failed:", err);
      setError(
        "Couldn't sketch that image. Make sure the sketch service is running and try again.",
      );
      setPhase("error");
    }
  };

  // If already rendered in the past, then use the pre-rendered blob.
  const getPolaroid = async (): Promise<Blob | null> => {
    if (polaroidBlob) return polaroidBlob;
    if (!revealSrc) return null;
    return renderPolaroidBlob(revealSrc, buildPolaroidCaption());
  };

  const downloadBlob = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "linarov-sketch.png";
    a.click();
    // Revoke on the next tick — releasing it synchronously can cancel the
    // download before the browser has read the blob.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const saveSketch = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const blob = await getPolaroid();
      if (blob) downloadBlob(blob);
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSaving(false);
    }
  };

  const shareSketch = async () => {
    try {
      const blob = await getPolaroid();
      if (!blob) return;

      const file = new File([blob], "linarov-sketch.png", {
        type: "image/png",
      });

      // canShare with the actual file confirms the browser will take an image;
      // some share-capable browsers (mostly desktop) can't, so we download.
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: SHARE_TEXT, url: SHARE_URL });
      } else {
        downloadBlob(blob);
      }
    } catch (err) {
      // Swallow the user dismissing the native share sheet.
      if ((err as Error).name !== "AbortError") {
        console.error("Share failed:", err);
      }
    }
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file after a reset
    if (file) handleFile(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const showDropzone = phase === "idle" || phase === "error";
  const showPreview = phase === "processing" || phase === "ready";
  const showCanvas = phase === "tracing" || phase === "done";

  return (
    <div className="flex h-full w-full flex-col items-center bg-background px-3 py-4 text-text-primary overflow-scroll">
      {/* Top nav — brand + funnel back to the game */}
      <nav className="mb-8 flex w-full max-w-5xl items-center justify-between">
        <a href="/" className="text-lg md:text-xl font-ps2p">
          Linarov
        </a>
        <a
          href="/"
          className="cursor-pointer bg-accent px-3 py-1.5 text-base r-pixel-border md:text-xl"
        >
          Play Freud →
        </a>
      </nav>

      {/* Hero */}
      <header className="mb-6 max-w-xl space-y-2 text-center md:mb-8">
        <h1 className="text-[10px] md:text-xs font-ps2p">
          Turn any photo into a sketch that <span className="text-accent">draws itself.</span>
        </h1>
        <p className="text-base leading-tight text-text-secondary md:text-xl">
          The sketch engine behind Freud's Draw &amp; Guess mode.
        </p>
      </header>

      <div className="w-full max-w-2xl">
        <div className="relative aspect-[1.5] w-full overflow-hidden bg-surface pixel-border">
          {/* Idle / error: dropzone */}
          {showDropzone && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed p-4 text-center transition-colors ${
                dragging
                  ? "border-accent bg-accent/10"
                  : "border-text-secondary"
              }`}
            >
              <div className="relative flex items-center justify-center">
                <div className="absolute h-1 w-6 rounded-full bg-accent" />
                <div className="h-6 w-1 rounded-full bg-accent" />
              </div>
              <p className="text-base md:text-lg">Tap or drop a photo here</p>
              <p className="text-sm text-text-secondary md:text-base">
                We'll trace its edges · max {MAX_UPLOAD_MB}MB
              </p>
              {phase === "error" && error && (
                <p className="mt-1 text-[0.6rem] text-failure md:text-xs">
                  {error}
                </p>
              )}
            </button>
          )}

          {/* Processing / ready: uploaded image preview with an overlay */}
          {showPreview && previewUrl && (
            <>
              <img
                src={previewUrl}
                alt="Uploaded"
                className="absolute inset-0 h-full w-full object-contain"
              />

              {phase === "processing" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                  <p className="animate-ellipsis text-xs text-white md:text-sm">
                    Uploading
                  </p>
                </div>
              )}

              {phase === "ready" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <button
                    type="button"
                    onClick={() => setPhase("tracing")}
                    className="cursor-pointer bg-accent px-4 py-2 text-sm r-pixel-border md:text-base"
                  >
                    Start sketch
                  </button>
                </div>
              )}
            </>
          )}

          {/* Tracing / done: sketch canvas with the final reveal fading in */}
          {showCanvas && (
            <>
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                className="absolute inset-0 h-full w-full bg-white object-contain"
              />
              {revealSrc && (
                <img
                  src={revealSrc}
                  alt="Final sketch"
                  className={`absolute inset-0 h-full w-full bg-white object-contain transition-opacity duration-2000 ${
                    showReveal ? "opacity-100" : "opacity-0"
                  }`}
                />
              )}
            </>
          )}
        </div>

        {/* Controls */}
        {phase === "done" && (
          <div className="mt-4 flex justify-center gap-2">
            {supportsShare && (
              <button
                type="button"
                onClick={shareSketch}
                className="cursor-pointer bg-accent px-4 py-2 text-sm r-pixel-border md:text-base"
              >
                Share
              </button>
            )}
            {(!isTouchDevice || !supportsShare) && (
              <button
                type="button"
                onClick={saveSketch}
                disabled={saving}
                className={`cursor-pointer px-4 py-2 text-sm r-pixel-border md:text-base disabled:opacity-60 ${
                  supportsShare ? "bg-surface" : "bg-accent"
                }`}
              >
                {saving ? "Saving…" : "Save"}
              </button>
            )}
            <button
              type="button"
              onClick={reset}
              className="cursor-pointer bg-surface px-4 py-2 text-sm r-pixel-border md:text-base"
            >
              Try another
            </button>
          </div>
        )}
      </div>

      {/* How it works — onboarding + empty-state filler; only before an upload */}
      {showDropzone && (
        <div className="mt-6 grid w-full max-w-2xl grid-cols-3 gap-3 text-center md:mt-9">
          {[
            { n: "1", label: "Upload a photo" },
            { n: "2", label: "Watch it sketch" },
            { n: "3", label: "Save & share" },
          ].map((step) => (
            <div key={step.n} className="space-y-2">
              <div className="mx-auto flex h-8 w-8 items-center justify-center bg-surface text-xs r-pixel-border md:h-10 md:w-10 md:text-sm">
                {step.n}
              </div>
              <p className="text-base text-text-secondary md:text-lg">
                {step.label}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto w-full max-w-5xl pt-9 text-center text-sm text-text-secondary-2 md:text-base">
        Powered by Freud ·{" "}
        <a href="/" className="text-text-secondary underline">
          playfreud.com
        </a>
      </footer>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={onInputChange}
        className="hidden"
      />
    </div>
  );
}
