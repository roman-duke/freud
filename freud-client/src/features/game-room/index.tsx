import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";
import Link from "@/assets/icons/link.png";
import Camera from "@/assets/icons/camera.png";
import Pencil from "@/assets/icons/pencil-tool.png";
import Fill from "@/assets/icons/fill-tool.png";
import Trash from "@/assets/icons/trash.png";
import StrokeRadius from "@/assets/icons/stroke-radius.png";
import { multiPlayerReminderBank } from "@/lib";
import {
  type PartialPictonaryConfig,
  pictionaryConfigSchema,
} from "./lib/schema";
import DeleteIcon from "@/assets/icons/delete.svg?react";
import UndoIcon from "@/assets/icons/undo.svg?react";
import z from "zod";
import { useWS } from "@/app/context/socket-context";
import { useChat } from "@/app/context/chat-context";
import type {
  ProcessedImage,
} from "@/types/game-actions";
import { useRoom } from "@/app/context/room-context";
import { usePlayers } from "@/app/context/player-context";
import { clamp } from "@/utils";
import { play } from "@/features/home/hooks/sound-effects";
import { useMusicTheme } from "@/app/context/home-theme";
import type {
  Command,
  SingleStroke,
  StrokeConfig,
  StrokeGroup,
} from "@/types/stroke";
import { Chat } from "./chat";
import { PlayersList } from "./players";
import { ChatBubbles } from "./chat/components/bubbles";
import { Header } from "./components/header";
import { GameStatus } from "./components/game-status";
import { FinalLeaderboard } from "./components/final-leaderboard";
import { GameSetup } from "./components/game-setup";
import { RoundTransition } from "./components/round-transition";
import { TriviaMode } from "./game-modes/trivia";
import { PAINT_COLORS, STROKE_WEIGHTS } from "./constants";

export default function GameRoom() {
  const gameRoomRef = useRef<HTMLDivElement | null>(null);
  const [isPseudoMobile, setIsPseudoMobile] = useState(false);

  // Register resize observer callback and also play the sound effect
  // for joining a room
  useEffect(() => {
    const gameRoomElem = gameRoomRef.current;
    if (!gameRoomElem) return;

    const observer = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        const elemDimensions = entry.contentRect;
        const aspectRatio = elemDimensions.width / elemDimensions.height;

        if (aspectRatio <= 1.25) {
          setIsPseudoMobile(true);
        } else {
          setIsPseudoMobile(false);
        }
      });
    });

    observer.observe(gameRoomElem);

    // Play sound effect
    play("roomJoin");

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={gameRoomRef}
      className="game-room w-full md:px-3 md:py-3 overflow-auto md:w-[95%] max-w-315 gap-0.5 md:gap-y-3 md:gap-x-2 md:my-0"
    >
      <Header />
      <GameStatus />
      <PlayersList />
      <MainArea isMobile={isPseudoMobile} />
      <Chat />
    </div>
  );
}

function MainArea({ isMobile }: { isMobile: boolean }) {
  // const { subscribe } = useWS();
  const { roomPlayers } = usePlayers();
  const { roomState, gameMode } = useRoom();

  return (
    <div className="relative flex flex-col [grid-area:canvas] bg-surface-2 pixel-border">
      {roomState === "setup" && <GameSetup />}

      {(roomState === "config" || roomState === "active") &&
        ((gameMode === "trivia" && <TriviaMode isMobile={isMobile} />) ||
          (gameMode === "pictionary" && <PictionaryMode />) ||
          (gameMode === "linarov" && <div>Linarov Mode</div>))}

      {roomState === "finished" && <FinalLeaderboard players={roomPlayers} />}
      <ChatBubbles />
    </div>
  );
}

function PictionaryMode() {
  const { subscribe } = useWS();
  const { setRoomPlayers } = usePlayers();
  const { roomState, setRoomState, round, setRound } = useRoom();

  const [roundWordLength, setRoundWordLength] = useState<number>(0);
  const [roundWord, setRoundWord] = useState<string | null>(null);

  const [roundIntroTime, setRoundIntroTime] = useState<number>(0);
  const [roundOutroTime, setRoundOutroTime] = useState<number>(0);

  // There are three possible states for the gameplay area. The first
  // state is the screen that shows the animation for the current round
  // that the players are on, the second is the actual display of the
  // questions and the third is the answerReveal.
  const [gameplayState, setGameplayState] = useState<
    "round" | "guessWord" | "answerReveal"
  >("round");

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roundIntro") {
        setRoomState("active");
        setRound(data.payload.round + 1);
        setRoundIntroTime(data.payload.roundStartDelay);
        setRoundOutroTime(data.payload.roundEndDelay);

        setGameplayState("round");

        // play the round transition audio
        play("roundTransition");
      } else if (data.type === "roundWord") {
        setRoundWordLength(data.payload.wordLength);
        setGameplayState("guessWord");
      } else if (data.type === "roundOutro") {
        // Update the player list (to reflect the latest scores)
        // And also reveal the answer at that point
        setRoomPlayers([...data.payload.players]);
        setRoundWord(data.payload.word);
        setGameplayState("answerReveal");
      } else if (data.type === "gameOver") {
        setRoomState("finished");
        setRoomPlayers([...data.payload.players]);
      }
    });
  }, [subscribe]);

  return (
    <>
      {roomState === "config" && <PictionarySetup />}
      {roomState === "active" && (
        <PictionaryGameplay
          currentRound={round}
          playState={gameplayState}
          setPlayState={setGameplayState}
          introTime={roundIntroTime}
          outroTime={roundOutroTime}
          currentWordLength={roundWordLength}
          correctWord={roundWord}
        />
      )}
    </>
  );
}

// function LinarovMode() {}

function PictionarySetup() {
  const { send, subscribe } = useWS();
  const { roomCode } = useRoom();
  const { roomPlayers } = usePlayers();
  const { copyRoomLink, setMessages } = useChat();
  const { pauseAudio } = useMusicTheme();
  const [drawTime, setDrawTime] = useState<number | "">(60);
  const [customWords, setCustomWords] = useState<string[]>(["", "", ""]);

  const [validationErrors, setValidationErrors] =
    useState<PartialPictonaryConfig>();

  const configurePictionary = () => {
    const config = {
      drawTime,
      customWords,
    };

    const parseResult = pictionaryConfigSchema.safeParse(config);

    if (!parseResult.success) {
      setValidationErrors(z.flattenError(parseResult.error).fieldErrors);
      return;
    }

    if (roomPlayers.length < 2) {
      const message =
        multiPlayerReminderBank[
          Math.floor(Math.random() * multiPlayerReminderBank.length)
        ];
      setMessages((prev) => {
        const newMessage = {
          type: "multiplayerReminder",
          msg: message,
        } as const;
        return [...prev, newMessage];
      });

      return;
    }

    send({
      type: "game",
      body: {
        type: "configPictionary",
        payload: {
          roomId: roomCode,
          drawTime: parseResult.data.drawTime * 1000,
          customWords: parseResult.data.customWords,
        },
      },
    });
  };

  // TODO: Ideally, we should just start the game at the point of pictionaryConfig
  // in order to prevent cases where of duplication of actions, having to handle that
  // and whatnot
  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "pictionarySet") {
        send({
          type: "game",
          body: {
            type: "startGame",
            payload: {
              roomId: roomCode,
            },
          },
        });

        pauseAudio();
      }
    });
  }, [subscribe]);

  return (
    <div className="h-100 md:max-h-150 flex flex-col min-h-0 md:space-y-3">
      <div className="pt-4 p-3 pb-0">
        <h2 className="text-2xl leading-4">Configure Draw & Guess Mode</h2>
        <span className="text-text-secondary font-bold">
          Set the draw time and add words for your friends to guess.
        </span>
      </div>

      <div className="flex-1 min-h-0 flex flex-col">
        <div className="h-full overflow-y-auto [scrollbar-width:none] p-3 space-y-3.5">
          {/* Draw Time */}
          <div>
            <div className="flex flex-col">
              <span className="text-text-secondary-2">
                Draw Time (60 - 100 seconds)
              </span>
              <input
                min={60}
                max={100}
                type="number"
                placeholder="60"
                value={drawTime}
                className="px-3 text-lg border border-text-secondary w-fit outline-0"
                onChange={(e) => {
                  const value = parseInt(e.target.value);
                  if (isNaN(value)) {
                    setDrawTime("");
                    return;
                  }
                  setDrawTime(value);
                }}
                onBlur={() => {
                  if (drawTime === "") return;
                  if (drawTime >= 60 && drawTime <= 100) return;
                  setDrawTime(clamp(drawTime as number, 60, 100));
                }}
              />
            </div>
            {validationErrors?.drawTime && (
              <div className="max-h-8">
                <p className="text-sm text-failure">
                  {validationErrors.drawTime[0]}
                </p>
              </div>
            )}
          </div>

          {/* Custom Words */}
          <div className="space-y-2">
            <h3 className="text-text-secondary-2">Custom Words</h3>

            {customWords.map((word, idx) => (
              <div key={`word-${idx}`} className="flex items-center gap-x-2">
                <div className="flex items-center gap-x-2 w-full">
                  <label>Word {idx + 1}</label>
                  <input
                    key={word}
                    defaultValue={word}
                    onBlur={(e) => {
                      const updated = [...customWords];
                      updated[idx] = e.target.value;
                      setCustomWords(updated);
                    }}
                    className="flex-1 border border-text-secondary px-2 text-lg outline-0"
                    placeholder={`Enter word ${idx + 1}...`}
                  />
                </div>

                {customWords.length > 3 && (
                  <div
                    onClick={() => {
                      setCustomWords(customWords.filter((_, i) => i !== idx));
                    }}
                    className="animate-jitter cursor-pointer"
                  >
                    <DeleteIcon className="size-4" />
                  </div>
                )}
              </div>
            ))}

            {validationErrors?.customWords && (
              <div className="max-h-8">
                <p className="text-sm text-failure">
                  {validationErrors.customWords[0]}
                </p>
              </div>
            )}

            {customWords.length < 6 && (
              <div
                onClick={() => setCustomWords([...customWords, ""])}
                className="text-lg cursor-pointer"
              >
                [+ Add Word (max of 6)]
              </div>
            )}
          </div>
        </div>

        <div className="flex">
          <button
            onClick={configurePictionary}
            className="py-1 px-3 basis-2/3 surface-pixel-border cursor-pointer bg-accent"
          >
            Start Game!
          </button>

          <button
            onClick={copyRoomLink}
            className="flex items-center justify-center gap-1 bg-surface text-surface-2 py-1 px-3 basis-1/3 surface-pixel-border cursor-pointer"
          >
            <img src={Link} className="h-6 rotate-30 p-1 link-filter" />
            Invite
          </button>
        </div>
      </div>
    </div>
  );
}

function PictionaryGameplay({
  playState,
  setPlayState,
  introTime,
  // outroTime,
  currentRound,
  currentWordLength,
  correctWord,
}: {
  playState: "round" | "guessWord" | "answerReveal";
  setPlayState: Dispatch<
    SetStateAction<"round" | "guessWord" | "answerReveal">
  >;
  introTime: number;
  outroTime: number;
  currentRound: number;
  correctWord: string | null;
  currentWordLength: number;
}) {
  const { send, subscribe } = useWS();
  const { setMessages } = useChat();
  const { roomCode, strokesGroupsRef } = useRoom();
  const { playerRole } = usePlayers();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasContextRef = useRef<CanvasRenderingContext2D>(null);
  const lineSegmentRef = useRef<number[]>([]);
  const isHost = playerRole === "host";

  const canvasConfRef = useRef<StrokeConfig>({
    color: 0,
    lineWidth: 12,
    drawingMode: "brush",
  });

  // Linarov state management
  const [linarovState, setLinarovState] = useState<
    "idle" | "processing" | "ready" | "tracing"
  >("idle");
  const [linarovActive, setLinarovActive] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLinarovToggle = () => {
    if (linarovActive) {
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
      setLinarovActive(false);
    } else {
      setLinarovActive(true);
      // fileInputRef.current?.click();
    }
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setLinarovActive(false);
      return;
    }

    // Create a preview URL for the selected image
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setLinarovState("processing");

    // Reset the input so the same file can be re-selected
    e.target.value = "";

    const formData = new FormData();
    formData.append("linarov-file", file);
    formData.append("mode", "linarov");
    formData.append("algorithm", "canny");
    formData.append("roomId", roomCode);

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

      setLinarovState("ready");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      console.error("Image processing failed:", err);
      setLinarovState("idle");
      setLinarovActive(false);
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

  const handleEdgeReveal = () => {
    // Trigger the broadcast of the edge reveal here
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

  const automaticTrace = (pImage: ProcessedImage) => {
    // For now, this just works for canny and is pretty ishy
    const ctx = canvasContextRef.current;
    const canvasElem = canvasRef.current;
    if (!ctx || !canvasElem) return;

    const duration = 10_000;

    // Configs to test
    ctx.strokeStyle = "white";
    ctx.fillRect(0, 0, canvasElem.width, canvasElem.height);
    ctx.fillStyle = "black";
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
      if (!ctx || !isHost || !canvasElem) return;

      if (canvasConfRef.current.drawingMode === "brush") {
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

        // Batch the line segments immediately
        batchPointsToSegment(coord.x, coord.y);
        batchPointsToSegment(coord.x, coord.y);

        ctx.moveTo(coord.x, coord.y);
        ctx.lineTo(coord.x, coord.y);
        ctx.stroke();
      } else {
        // If in fill mode, then apply a fill to the enclosed area
        const coord = getScaledCoordinates({ x: e.offsetX, y: e.offsetY });
        if (!coord) return;

        floodFill(canvasElem, canvasConfRef.current.color, [coord.x, coord.y]);
        updateAndSendCommand({ type: "fill", x: coord.x, y: coord.y });
      }
    }

    function interactiveDraw(e: PointerEvent) {
      if (!ctx || !isHost || canvasConfRef.current.drawingMode === "fill")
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
      if (!ctx || !isHost) return;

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
  }, [playState, linarovActive, linarovState]);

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
        automaticTrace(pImage);
      }
    });
  }, [subscribe]);

  useEffect(() => {
    // Reset the line segment and the strokeGroup at the end of each round
    lineSegmentRef.current = [];
    strokesGroupsRef.current = [];
  }, [correctWord]);

  useEffect(() => {
    setLinarovActive(false);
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
            {linarovActive && isHost && linarovState !== "tracing" ? (
              <LinarovUpload
                linarovState={linarovState}
                fileInputRef={fileInputRef}
                imagePreview={imagePreview}
              />
            ) : (
              <canvas
                ref={canvasRef}
                className={`w-full h-full touch-none ${!isHost ? "pointer-events-none cursor-not-allowed" : "cursor-crosshair"}`}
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
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
            <span className="text-text-secondary font-bold">The word was</span>
            <div className="text-4xl font-bold tracking-widest px-4 py-2 dark-pixel-border">
              {correctWord ?? "Balablu!"}
            </div>
          </div>
        )}

        <WordBlanks
          length={currentWordLength}
          correctWord={correctWord ?? "Balablu!"}
          shouldShow={playState === "answerReveal"}
        />
      </div>

      {isHost && !linarovActive && (
        <SketchTools
          configRef={canvasConfRef}
          cRef={canvasRef}
          linarovActive={linarovActive}
          onLinarovToggle={handleLinarovToggle}
        />
      )}

      {isHost && linarovActive && linarovState !== "tracing" && (
        <LinarovControls
          linarovState={linarovState}
          fileInputRef={fileInputRef}
          onImageSelect={handleImageSelect}
          onBackToManual={handleLinarovToggle}
          onImageProcessed={handleEdgeReveal}
        />
      )}
    </>
  );
}

function SketchTools({
  configRef,
  cRef,
  linarovActive,
  onLinarovToggle,
}: {
  configRef: RefObject<StrokeConfig>;
  cRef: RefObject<HTMLCanvasElement | null>;
  linarovActive: boolean;
  onLinarovToggle: () => void;
}) {
  const { send } = useWS();
  const { roomCode } = useRoom();
  const [showPalette, setShowPalette] = useState(false);
  const [showWeights, setShowWeights] = useState(false);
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
              onLinarovToggle();

              // Also clear canvas in the event that user has opted to use the linarov tool
              clearCanvas();
            }}
            className={`${linarovActive ? "bg-accent" : "bg-surface-2"} flex items-center justify-center px-2 cursor-pointer`}
          >
            <img
              src={Camera}
              className="p-1.5 size-9 w-10 object-cover animate-jitter"
            />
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

function LinarovUpload({
  linarovState,
  fileInputRef,
  imagePreview,
}: {
  linarovState: "idle" | "processing" | "ready" | "tracing";
  fileInputRef: RefObject<HTMLInputElement | null>;
  imagePreview: string | null;
}) {
  const isProcessing = linarovState === "processing";

  return (
    <div
      onClick={() =>
        !isProcessing && !imagePreview && fileInputRef.current?.click()
      }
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
          <p className="text-[#1D9E75]/60 mt-1">We'll extract the edges</p>
        </>
      )}
    </div>
  );
}

function LinarovControls({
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

const WordBlanks = ({
  length,
  correctWord,
  shouldShow,
}: {
  length: number;
  correctWord: string;
  shouldShow: boolean;
}) => (
  <div className="absolute top-2 right-2 flex items-center justify-center gap-x-2">
    {shouldShow
      ? correctWord.split("").map((char, i) => (
          <span key={i} className="text-2xl font-bold leading-tight">
            {char}
          </span>
        ))
      : Array.from({ length }, (_, i) => (
          <span key={i} className="text-2xl font-bold">
            _
          </span>
        ))}
  </div>
);
