import { type RefObject, useState } from "react";
import type { StrokeConfig } from "@/types/stroke";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import StrokeRadius from "@/assets/icons/stroke-radius.png";
import Pencil from "@/assets/icons/pencil-tool.png";
import Trash from "@/assets/icons/trash.png";
import Fill from "@/assets/icons/fill-tool.png";
import Camera from "@/assets/icons/camera.png";
import UndoIcon from "@/assets/icons/undo.svg?react";
import { PAINT_COLORS, STROKE_WEIGHTS } from "@/features/game-room/constants";

export function SketchTools({
  configRef,
  cRef,
  linarovActive,
  onLinarovToggle,
}: {
  configRef: RefObject<StrokeConfig>;
  cRef: RefObject<HTMLCanvasElement | null>;
  linarovActive: boolean;
  onLinarovToggle: (mode: "linarov" | "pixel") => void;
}) {
  const { send } = useWS();
  const { roomCode } = useRoom();
  const [showPalette, setShowPalette] = useState(false);
  const [showWeights, setShowWeights] = useState(false);
  const [showLinarovOpts, setShowLinarovOpts] = useState(false);
  const [drawMode, setDrawMode] =
    useState<StrokeConfig["drawingMode"]>("brush");
  const config = configRef.current;

  const selectedRgba = PAINT_COLORS[config.color];
  const selectedCss = `rgb(${selectedRgba[0]}, ${selectedRgba[1]}, ${selectedRgba[2]})`;

  const updateDrawMode = (mode: "brush" | "fill") => {
    configRef.current = {
      ...config,
      drawingMode: mode,
    };
    setDrawMode(mode);
  };

  const clearCanvas = () => {
    const canvasElem = cRef.current;
    const ctx = canvasElem?.getContext("2d");

    if (!ctx || !canvasElem) return;

    ctx.clearRect(0, 0, canvasElem.width, canvasElem.height);

    // Send request to the server
    send({
      type: "game",
      body: {
        type: "clearCanvas",
        payload: {
          roomId: roomCode,
        },
      },
    });
  };

  return (
    <div className="relative">
      {showPalette && (
        <div className="absolute bottom-full left-0 right-0 grid grid-cols-13 w-full">
          {PAINT_COLORS.map((color, idx) => (
            <div
              key={idx}
              onClick={() => {
                configRef.current = {
                  ...config,
                  color: idx,
                };
                setShowPalette(false);
              }}
              className={`h-7 cursor-pointer ${idx === config.color ? "border-2 border-white" : ""}`}
              style={{
                backgroundColor: `rgb(${color[0]}, ${color[1]}, ${color[2]})`,
              }}
            />
          ))}
        </div>
      )}

      {showWeights && (
        <div className="absolute bottom-full left-9 flex bg-surface-2">
          {STROKE_WEIGHTS.map((weight) => (
            <div
              key={weight}
              onClick={() => {
                configRef.current = {
                  ...config,
                  lineWidth: weight,
                };
                setShowWeights(false);
              }}
              className={`flex items-center justify-center size-9 cursor-pointer ${weight === config.lineWidth ? "bg-accent" : ""}`}
            >
              <img
                src={StrokeRadius}
                className="animate-jitter"
                style={{ width: weight + 4, height: weight + 4 }}
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-between bg-surface">
        {/* Color and line width tool */}
        <div className="flex">
          <div
            onClick={() => {
              setShowPalette(!showPalette);
              setShowWeights(false);
            }}
            className="size-9 cursor-pointer border-r-2 border-r-background"
            style={{ backgroundColor: selectedCss }}
          />

          <div
            onClick={() => {
              setShowWeights(!showWeights);
              setShowPalette(false);
            }}
            className="size-9 bg-surface-2 flex items-center justify-center cursor-pointer"
          >
            <img
              src={StrokeRadius}
              className="animate-jitter"
              style={{
                width: config.lineWidth + 4,
                height: config.lineWidth + 4,
              }}
            />
          </div>
        </div>

        {/* Pencil, Bucket Fill, and Linarov tool */}
        <div className="absolute left-1/2 -translate-x-1/2 flex">
          <div
            onClick={() => {
              updateDrawMode("brush");
            }}
            className={`border-r-2 ${!linarovActive && drawMode === "brush" ? "bg-accent" : "bg-surface-2"}`}
          >
            <img
              src={Pencil}
              className="p-1 size-9 -rotate-10 animate-jitter"
            />
          </div>

          <div
            onClick={() => {
              updateDrawMode("fill");
            }}
            className={`border-r-2 ${!linarovActive && drawMode === "fill" ? "bg-accent" : "bg-surface-2"}`}
          >
            <img
              src={Fill}
              className="p-1.5 size-9 w-10 object-cover animate-jitter"
            />
          </div>

          <div
            onClick={() => {
              setShowLinarovOpts(!showLinarovOpts);
              setShowPalette(false);
              setShowWeights(false);
            }}
            className={`${linarovActive ? "bg-accent" : "bg-surface-2"} relative flex items-center justify-center cursor-pointer`}
          >
            <img
              src={Camera}
              className="p-1.5 size-9 w-10 object-cover animate-jitter"
            />

            {showLinarovOpts && (
              <div className="absolute bottom-full left-0 flex flex-col bg-surface-2 text-background text-sm whitespace-nowrap">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowLinarovOpts(false);
                    onLinarovToggle("linarov");
                    clearCanvas();
                  }}
                  className="px-3 py-1.5 border border-background/20 hover:bg-accent hover:text-white cursor-pointer text-left"
                >
                  Edge Reveal
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowLinarovOpts(false);
                    onLinarovToggle("pixel");
                    clearCanvas();
                  }}
                  className="px-3 py-1.5 border border-background/20 hover:bg-accent hover:text-white cursor-pointer text-left"
                >
                  Pixelate
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Undo and Trash tool */}
        <div className="flex items-center">
          <div className="bg-surface-2 border-r-2 border-r-background">
            <div className="animate-jitter">
              <UndoIcon className="size-9 stroke-gray-50" />
            </div>
          </div>

          <div onClick={clearCanvas} className="bg-surface-2">
            <img src={Trash} className="size-9 animate-jitter" />
          </div>
        </div>
      </div>
    </div>
  );
}
