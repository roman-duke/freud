import { useChat } from "@/app/context/chat-context";
import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import type { EdgeResponse } from "@/types/game-actions";
import type {
  StrokeConfig,
  SingleStroke,
  StrokeGroup,
  Command,
} from "@/types/stroke";
import {
  type Dispatch,
  type SetStateAction,
  useRef,
  useState,
  useCallback,
  useEffect,
} from "react";
import { RoundTransition } from "../../../components/round-transition";
import { TurnIntro } from "../../../components/turn-intro";
import { MAX_UPLOAD_BYTES, PAINT_COLORS } from "../../../constants";
import { LinarovControls } from "./controls";
import { SketchTools } from "./sketch-tools";
import { LinarovUpload } from "./upload";
import { WordBlanks } from "./word-blanks";

export function PictionaryGameplay({
  playState,
  setPlayState,
  introTime,
  outroTime,
  currentRound,
  wordSegments,
  correctWord,
  roundImage,
}: {
  playState: "round" | "guessWord" | "answerReveal";
  setPlayState: Dispatch<
    SetStateAction<"round" | "guessWord" | "answerReveal">
  >;
  introTime: number;
  outroTime: number;
  currentRound: number;
  correctWord: string | null;
  wordSegments: number[];
  roundImage: string | null;
}) {
  const { myself, roomPlayers } = usePlayers();
  const { setMessages } = useChat();
  const { send, subscribe } = useWS();
  const lineSegmentRef = useRef<number[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasContextRef = useRef<CanvasRenderingContext2D>(null);
  const { roomCode, strokesGroupsRef, currentDrawerId, gameCategory } =
    useRoom();
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const isDrawer = myself?.id === currentDrawerId;

  const drawerName =
    roomPlayers.find((p) => p.id === currentDrawerId)?.username ?? "Someone";

  const [turnIntro, setTurnIntro] = useState<number | null>(null);
  const [revealPhase, setRevealPhase] = useState<"word" | "image">("word");

  const revealImageSrc = roundImage
    ? roundImage.startsWith("data:")
      ? roundImage
      : `data:image/png;base64,${roundImage}`
    : null;

  useEffect(() => {
    // Only sequence when this outro actually has an image to reveal; otherwise
    // the word simply holds the stage for the whole outro.
    if (playState !== "answerReveal" || !revealImageSrc) {
      setRevealPhase("word");
      return;
    }

    setRevealPhase("word");
    const id = setTimeout(() => setRevealPhase("image"), outroTime / 3);
    return () => clearTimeout(id);
  }, [playState, revealImageSrc, outroTime]);

  const canvasDefaults = {
    color: 0,
    lineWidth: 12,
    drawingMode: "brush",
  } as const;

  const canvasConfRef = useRef<StrokeConfig>(canvasDefaults);

  // Linarov state management
  const [linarovState, setLinarovState] = useState<
    "idle" | "selecting" | "processing" | "ready" | "tracing"
  >("idle");
  // Which reveal style the host picked from the camera menu. Drives both the
  // process-image payload and the copy shown during selection.
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLinarovToggle = () => {
    if (linarovState !== "idle") {
      // Switching back to manual — cancel any in-flight upload
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
        setImagePreview(null);
      }
      setLinarovState("idle");
    } else {
      setLinarovState("selecting");
      // fileInputRef.current?.click();
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setLinarovState("idle");
      return;
    }

    // Reject oversized files before the upload round-trip; mirrors the server's
    // multer cap. Reset the input so the same (or a resized) file can be re-picked.
    if (file.size > MAX_UPLOAD_BYTES) {
      setMessages((prev) => [
        ...prev,
        { type: "imageProcessingError", msg: "Selected image too large" },
      ]);
      e.target.value = "";
      return;
    }

    setPreviewFile(file);

    // Create a preview URL for the selected image
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);

    // Reset the input so the same file can be re-selected
    e.target.value = "";
  };

  const handleProcessImage = async () => {
    if (!previewFile) return;

    const formData = new FormData();
    formData.append("linarov-file", previewFile);
    formData.append("roomId", roomCode);
    formData.append("mode", "linarov");
    formData.append("algorithm", "informative");

    setLinarovState("processing");

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const baseUrl = import.meta.env.DEV
        ? import.meta.env.VITE_FREUD_API_URL
        : "";
      const response = await fetch(`${baseUrl}/api/images/processImage`, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("Image processing failed");
      }

      await response.json();

      // setLinarovState("ready");

      triggerImageReveal();
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      console.error("Image processing failed:", err);
      setLinarovState("idle");
      setMessages((prev) => [
        ...prev,
        {
          type: "imageProcessingError",
          msg: "Unexpected error occurred during image processing",
        },
      ]);
      setImagePreview((prev) => {
        if (prev) {
          URL.revokeObjectURL(prev);
        }

        return null;
      });
    } finally {
      abortControllerRef.current = null;
    }
  };

  const triggerImageReveal = () => {
    // Trigger the broadcast of the image reveal here. The server already knows
    // whether the stored image is an edge-trace or a pixelation sequence.
    send({
      type: "game",
      body: {
        type: "startImageReveal",
        payload: {
          roomId: roomCode,
        },
      },
    });

    setLinarovState("tracing");
  };

  // Application of the BFS algorithm to find the areas to fill
  const floodFill = useCallback(
    (
      canvasElem: HTMLCanvasElement,
      targetFill: number,
      startNode: [number, number],
    ) => {
      const canvasCtx = canvasContextRef.current;
      if (!canvasCtx) return;

      const imageData = canvasCtx.getImageData(
        0,
        0,
        canvasElem.width,
        canvasElem.height,
      );
      const data = imageData?.data!;

      if (!data) return;

      // Get the pixel idx (in rgba) of the startNode pixel value
      // As we use this internally to get the fill color and compare
      // with any node we visit
      const intStartNode = [
        Math.trunc(startNode[0]),
        Math.trunc(startNode[1]),
      ] as [number, number];

      const startNodeColor = getPixelColor(...intStartNode);

      const markedNodes: Set<number> = new Set();
      let queue: [number, number][] = [intStartNode];

      let front = 0;

      while (front < queue.length) {
        // First, remove the first item from the queue
        const currNode = queue[front];
        front++;

        // This is necessary because lookups happen by referential equality
        const nodePixelIdx = getPixelIdx(...currNode);

        if (!markedNodes.has(nodePixelIdx)) {
          // Visit the node and mark it, updating the color in the process
          setPixelColor(...currNode, ...PAINT_COLORS[targetFill]);
          markedNodes.add(nodePixelIdx);

          for (const node of findUnmarkedNeighbours(currNode)) {
            queue.push(node);
          }
        }
      }

      // At this point, we shall apply all the changes to the canvas in one fell swoop
      canvasCtx.putImageData(imageData, 0, 0);

      // Neighbours are determined by actual neighbours that have the same fill
      // color as currFill
      function findUnmarkedNeighbours(
        // canvasElem: HTMLCanvasElement,
        node: [number, number],
      ) {
        // We find neighbours by looking in the four cardinal directions
        // from the current point, if they exist (there could be the case
        // where we are at the edge points)
        const neighbours = [] as [number, number][];
        // This is actually the naive way of getting the cardinal points.
        // Is there a faster way to do this?
        for (let i = 0; i < 4; i++) {
          const unitCardinals = [
            [0, -1],
            [1, 0],
            [0, 1],
            [-1, 0],
          ];

          const newXCoord = node[0] + unitCardinals[i][0];
          const newYCoord = node[1] + unitCardinals[i][1];

          if (
            newXCoord < 0 ||
            newXCoord >= canvasElem.width ||
            newYCoord < 0 ||
            newYCoord >= canvasElem.height
          ) {
            continue;
          }

          const newNode = [newXCoord, newYCoord] as [number, number];
          const newNodePixelIdx = getPixelIdx(...newNode);

          // Check if the neighbour is marked already and has the same fill as currFill;
          // if so, just continue the search for unmarked neighbours
          const currPixelIdx = getPixelIdx(...newNode);

          if (
            markedNodes.has(newNodePixelIdx) ||
            !isSameColor(startNodeColor, currPixelIdx)
          ) {
            continue;
          }

          neighbours.push(newNode);
        }

        return neighbours;
      }

      //================================= Canvas Helper functions ===================================//
      function getPixelIdx(x: number, y: number) {
        // Each pixel has 4 values (each representing the r, g, b channels and then the alpha value)
        return (y * canvasElem.width + x) * 4;
      }

      function isSameColor(c: number[], j: number) {
        return (
          c[0] === data[j] &&
          c[1] === data[j + 1] &&
          c[2] === data[j + 2] &&
          c[3] === data[j + 3]
        );
      }

      // // Helper function to get pixel current fill color
      function getPixelColor(x: number, y: number) {
        const i = getPixelIdx(x, y);
        return [data[i], data[i + 1], data[i + 2], data[i + 3]];
      }

      // Helper function to set pixel current fill color
      function setPixelColor(
        x: number,
        y: number,
        r: number,
        g: number,
        b: number,
        a = 255,
      ) {
        const i = getPixelIdx(x, y);
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
        data[i + 3] = a;
      }
      //==============================================================================================//
    },
    [],
  );

  const automaticDraw = useCallback((s: SingleStroke) => {
    const ctx = canvasContextRef.current;
    const strokesGroups = strokesGroupsRef.current;
    const canvasElem = canvasRef.current;
    if (!ctx || !canvasElem) return;

    const currentStrokeGroup = strokesGroups.at(-1);
    if (s.command[0] === "brush") {
      if (currentStrokeGroup?.id === s.id) {
        currentStrokeGroup.commands.push(s.command);
      } else {
        ctx.beginPath();
        // Move to the start point
        ctx.moveTo(s.command[3], s.command[4]);
        strokesGroups.push({ id: s.id, commands: [s.command] });
        // Update the necessary presets
        ctx.lineWidth = s.command[2];
        const color = PAINT_COLORS[s.command[1]];
        ctx.strokeStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${color[3]})`;
      }
      ctx.lineTo(s.command[3], s.command[4]);
      ctx.lineTo(s.command[5], s.command[6]);
      ctx.stroke();
    } else {
      floodFill(canvasElem, s.command[1], [s.command[2], s.command[3]]);
    }
  }, []);

  const automaticTrace = (pImage: EdgeResponse) => {
    // For now, this just works for canny and is pretty ishy
    const ctx = canvasContextRef.current;
    const canvasElem = canvasRef.current;
    if (!ctx || !canvasElem) return;

    const duration = 10_000;

    // Configs to test
    ctx.strokeStyle = "black";
    // ctx.fillRect(0, 0, canvasElem.width, canvasElem.height);
    // ctx.fillStyle = "white";
    ctx.lineWidth = 2;

    const contours = pImage.contours;
    const [imWidth, imHeight] = [pImage.width, pImage.height];
    const totalSegments = contours.reduce((sum, c) => sum + c.length, 0);
    const msPerSegment = duration / totalSegments;
    const segmentsPerTick = Math.max(1, Math.round(16 / msPerSegment));

    // Function to get the scaled points (so that we can render it like the
    // way css would render object-fit: contain)
    const scaleX = canvasElem.width / imWidth;
    const scaleY = canvasElem.height / imHeight;
    const scale = Math.min(scaleX, scaleY);

    // Calculate the offset
    const offsetX = (canvasElem.width - imWidth * scale) / 2;
    const offsetY = (canvasElem.height - imHeight * scale) / 2;

    const transformPoint = (x: number, y: number) => ({
      x: x * scale + offsetX,
      y: y * scale + offsetY,
    });

    // This points to the particular point in the contour sequences to look into
    // The first point indicates the row and the second indicates the column We
    // use it to know when to move to another row and reset the column irrespective
    // of segments left to render
    let [cRow, cCol] = [0, 0];
    let lastX: number | undefined;
    let lastY: number | undefined;

    function tick() {
      if (!ctx) return;

      ctx.beginPath();
      if (lastX !== undefined && lastY !== undefined) {
        ctx.moveTo(lastX, lastY);
      }

      for (let i = 0; i < segmentsPerTick; i++) {
        const point = contours[cRow][cCol];
        const { x, y } = transformPoint(point[0], point[1]);

        // At the start of each row, basically call the moveTo method to that point
        if (cCol === 0) {
          ctx.moveTo(x, y);
        }

        ctx.lineTo(x, y);
        lastX = x;
        lastY = y;
        // Increment the col idx, else move to a new row and reset the col idx if
        // we have reached the end of this particular row
        if (cCol < contours[cRow].length - 1) {
          cCol += 1;
        } else if (cRow < contours.length - 1) {
          ((cRow += 1), (cCol = 0));
        } else {
          break;
        }
      }
      // Apply the stroke for this batch of segments
      ctx.stroke();

      // Schedule next tick only if there are segments remaining
      if (cRow < contours.length - 1 || cCol < contours[cRow].length - 1) {
        setTimeout(tick, 16);
      }
    }

    setTimeout(tick, 16);
  };

  useEffect(() => {
    const canvasElem = canvasRef.current;
    // Get the canvas 2d context
    const ctx = canvasElem?.getContext("2d", { willReadFrequently: true });
    const strokesGroups = strokesGroupsRef.current;

    let lineSegment = lineSegmentRef.current;

    // Reset the canvas config to default each time this effect runs
    canvasConfRef.current = canvasDefaults;

    if (!canvasElem || !ctx) return;

    canvasContextRef.current = ctx;
    // Set defaults
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = canvasConfRef.current.lineWidth;

    const createNewGroup = () => {
      const newStrokeGroup: StrokeGroup = {
        id: strokesGroups.length,
        commands: [],
      };

      strokesGroups.push(newStrokeGroup);
    };

    //=========== TODO: This whole implementation is messy =========//
    //=================== To be refactored later ===================//
    const updateAndSendCommand = (
      opts: { type: "brush" } | { type: "fill"; x: number; y: number } = {
        type: "brush",
      },
    ) => {
      // Update the necessary presets
      const config = canvasConfRef.current;

      const currStrokeGroup = strokesGroups.at(-1);
      if (!currStrokeGroup) return;

      let command: Command;

      if (opts.type === "brush") {
        // This is actually critical code, we shall come back to this
        if (lineSegment.length === 0) return;

        // If the startPoint does not have a corresponding endPoint, then
        // complete it by duplicating
        const points =
          lineSegment.length === 2
            ? [...lineSegment, ...lineSegment]
            : lineSegment;
        command = [
          "brush",
          config.color,
          config.lineWidth,
          ...points,
        ] as Command;
      } else {
        command = ["fill", config.color, opts.x, opts.y];
      }

      // Update the command and then send it over network
      currStrokeGroup.commands.push([...command]);
      send({
        type: "game",
        body: {
          type: "updateStrokes",
          payload: {
            roomId: roomCode,
            id: currStrokeGroup.id,
            command,
          },
        },
      });

      // Reset the line segments
      lineSegment = [];
    };

    const batchPointsToSegment = (x: number, y: number) => {
      lineSegment.push(x, y);

      if (lineSegment.length === 4) {
        updateAndSendCommand();
      }
    };
    //==============================================================//

    // Drawing only begins when a stroke has started
    let isDrawing = false;
    let isPenLifted = true;

    // useful for throttling
    let isThrottled = false;

    function getScaledCoordinates({ x, y }: { x: number; y: number }) {
      if (!canvasElem) return;

      // Canvas Dimensions
      const dimensions = canvasElem.getBoundingClientRect();
      const xPoint = (x / dimensions.width) * canvasElem.width;
      const yPoint = (y / dimensions.height) * canvasElem.height;

      return {
        x: xPoint,
        y: yPoint,
      };
    }

    function configurePen(ctx: CanvasRenderingContext2D) {
      const config = canvasConfRef.current;
      ctx.lineWidth = config.lineWidth;
      const selectedColor = PAINT_COLORS[config.color];
      ctx.strokeStyle = `rgba(${selectedColor[0]}, ${selectedColor[1]}, ${selectedColor[2]}, ${selectedColor[3]})`;
    }

    function startStroke(e: PointerEvent) {
      if (!ctx || !isDrawer || !canvasElem) return;

      canvasElem.setPointerCapture(e.pointerId);
      isDrawing = true;
      isPenLifted = false;

      // Call the pen configuration function
      configurePen(ctx);

      // Create a new stroke group
      ctx.beginPath();
      createNewGroup();

      const coord = getScaledCoordinates({ x: e.offsetX, y: e.offsetY });
      if (!coord) return;

      if (canvasConfRef.current.drawingMode === "brush") {
        // Batch the line segments immediately
        batchPointsToSegment(coord.x, coord.y);
        batchPointsToSegment(coord.x, coord.y);

        ctx.moveTo(coord.x, coord.y);
        ctx.lineTo(coord.x, coord.y);
        ctx.stroke();
      } else {
        // If in fill mode, then apply a fill to the enclosed area
        floodFill(canvasElem, canvasConfRef.current.color, [coord.x, coord.y]);
        updateAndSendCommand({ type: "fill", x: coord.x, y: coord.y });
      }
    }

    function interactiveDraw(e: PointerEvent) {
      if (!ctx || !isDrawer || canvasConfRef.current.drawingMode === "fill")
        return;

      if (isThrottled) return;

      if (isDrawing) {
        const rect = canvasElem?.getBoundingClientRect();
        if (!rect) return;

        const isOutsideCanvas =
          e.clientX + 50 < rect.left ||
          e.clientX - 50 > rect.right ||
          e.clientY + 50 < rect.top ||
          e.clientY - 50 > rect.bottom;

        const coord = getScaledCoordinates({ x: e.offsetX, y: e.offsetY });
        if (!coord) return;

        isThrottled = true;
        requestAnimationFrame(() => {
          isThrottled = false;

          if (isPenLifted) {
            isPenLifted = false;
            ctx.moveTo(coord.x, coord.y);
          } else {
            batchPointsToSegment(coord.x, coord.y);
            ctx.lineTo(coord.x, coord.y);
            ctx.stroke();
          }

          if (isOutsideCanvas) {
            isPenLifted = true;
          }
        });
      }
    }

    function endDraw() {
      if (!ctx || !isDrawer) return;

      // Send over the lingering "line segment" (close it to form a point)
      if (canvasConfRef.current.drawingMode === "brush") {
        updateAndSendCommand();
      }

      isDrawing = false;
      isPenLifted = true;
    }

    canvasElem.addEventListener("pointerdown", startStroke);
    canvasElem.addEventListener("pointermove", interactiveDraw);
    canvasElem.addEventListener("pointerup", endDraw);
    // canvasElem.addEventListener("pointerout", endDraw);

    return () => {
      canvasElem.removeEventListener("pointerdown", startStroke);
      canvasElem.removeEventListener("pointermove", interactiveDraw);
      canvasElem.removeEventListener("pointerup", endDraw);
      // canvasElem.removeEventListener("pointerout", endDraw);
    };
  }, [playState, isDrawer, linarovState]);

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "stroke") {
        const stroke = data.payload;
        automaticDraw(stroke);
      } else if (data.type === "clearCanvas") {
        // Clear the canvas here
        const canvasElem = canvasRef.current;
        const ctx = canvasElem?.getContext("2d");

        if (!ctx || !canvasElem) return;

        ctx.clearRect(0, 0, canvasElem.width, canvasElem.height);
      } else if (data.type === "imageReveal") {
        const pImage = data.payload.data;

        if (typeof pImage !== "string") {
          automaticTrace(pImage);
        }
      } else if (data.type === "playerDrawing") {
        // Kick off the per-turn beat. The drawer already has the word (via
        // `roundWord`); guessers learn who's up. A fresh nonce remounts the
        // overlay so its dismiss timer restarts each turn.
        setTurnIntro(data.payload.delay);
      }
    });
  }, [subscribe]);

  useEffect(() => {
    // Reset the line segment and the strokeGroup at the end of each round
    lineSegmentRef.current = [];
    strokesGroupsRef.current = [];
  }, [correctWord]);

  useEffect(() => {
    setLinarovState("idle");

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }

    if (playState !== "round") {
      setPlayState("round");
    }
  }, [currentRound]);

  return (
    <>
      <div className="relative aspect-[1.5]">
        {playState === "round" && (
          <RoundTransition introTime={introTime} currRound={currentRound} />
        )}

        {playState === "guessWord" && (
          <>
            {isDrawer &&
            linarovState !== "idle" &&
            linarovState !== "tracing" ? (
              <LinarovUpload
                linarovState={linarovState}
                fileInputRef={fileInputRef}
                imagePreview={imagePreview}
              />
            ) : (
              <canvas
                ref={canvasRef}
                className={`w-full h-full touch-none ${!isDrawer ? "pointer-events-none cursor-not-allowed" : "cursor-crosshair"}`}
                width={900}
                height={600}
              >
                <div className="flex flex-col gap-y-2 p-3 justify-center">
                  <h1 className="text-xl">Uh oh :(</h1>
                  <p className="text-lg">
                    It seems your browser does not support the canvas element.
                  </p>
                </div>
              </canvas>
            )}
          </>
        )}

        {playState === "answerReveal" && (
          <div className="absolute inset-0">
            <div
              className={`absolute inset-0 flex flex-col items-center justify-center text-center space-y-4 transition-opacity duration-500 ${
                revealImageSrc && revealPhase === "image"
                  ? "opacity-0"
                  : "opacity-100"
              }`}
            >
              <span className="text-text-secondary font-bold">
                The word was
              </span>
              <div className="text-4xl font-bold tracking-widest px-4 py-2 dark-pixel-border">
                {correctWord ?? "Balablu!"}
              </div>
            </div>

            {revealImageSrc && (
              <img
                src={revealImageSrc}
                alt="The traced image"
                className={`absolute inset-0 h-full w-full object-contain p-2 transition-opacity duration-500 ${
                  revealPhase === "image" ? "opacity-100" : "opacity-0"
                }`}
              />
            )}
          </div>
        )}

        {isDrawer && (
          <WordBlanks
            segments={wordSegments}
            correctWord={correctWord ?? "Balablu!"}
            shouldShow={playState === "answerReveal"}
          />
        )}

        {turnIntro && (
          <TurnIntro
            delay={turnIntro}
            word={correctWord}
            isDrawer={isDrawer}
            isPersonal={gameCategory === "personal"}
            drawerName={drawerName}
            onDone={() => setTurnIntro(null)}
          />
        )}
      </div>

      {isDrawer && linarovState === "idle" && playState === "guessWord" && (
        <SketchTools
          configRef={canvasConfRef}
          cRef={canvasRef}
          linarovActive={linarovState !== "idle"}
          onLinarovToggle={handleLinarovToggle}
        />
      )}

      {isDrawer && linarovState !== "idle" && linarovState !== "tracing" && (
        <LinarovControls
          linarovState={linarovState}
          fileInputRef={fileInputRef}
          onImageSelect={handleImageSelect}
          onBackToManual={() => handleLinarovToggle()}
          onProcessImage={handleProcessImage}
          imageSrc={imagePreview}
        />
      )}
    </>
  );
}
