import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type Dispatch,
  type KeyboardEvent,
  type RefObject,
  type SetStateAction,
} from "react";
import Clock from "@/assets/icons/clock.png";
import Link from "@/assets/icons/link.png";
import Camera from "@/assets/icons/camera.png";
import Pencil from "@/assets/icons/pencil-tool.png";
import Fill from "@/assets/icons/fill-tool.png";
import Trash from "@/assets/icons/trash.png";
import StrokeRadius from "@/assets/icons/stroke-radius.png";
import { images, multiPlayerReminderBank } from "@/lib";
import type {
  PartialQuestionKeys,
  Question,
  QuestionAnswer,
} from "./lib/schema";
import {
  defaultQuestion,
  type PartialPictonaryConfig,
  pictionaryConfigSchema,
  submissionQuestionSchema,
} from "./lib/schema";
import DeleteIcon from "@/assets/icons/delete.svg?react";
import UndoIcon from "@/assets/icons/undo.svg?react";
import z from "zod";
import { useWS } from "@/app/context/socket-context";
import type { ChatMessage, UserChatMessage } from "@/types/chat";
import { useChat } from "@/app/context/chat-context";
import type {
  AppMessageRes,
  DistributiveOmit,
  Player,
  ProcessedImage,
} from "@/types/game-actions";
import { useRoom } from "@/app/context/room-context";
import { useUsername } from "@/app/context/username-context";
import { usePlayers } from "@/app/context/player-context";
import { clamp, toOrdinal, usernameShortener } from "@/utils";
import { play, stop } from "@/features/home/hooks/sound-effects";
import { useMusicTheme } from "@/app/context/home-theme";
import type {
  Command,
  SingleStroke,
  StrokeConfig,
  StrokeGroup,
} from "@/types/stroke";

const PAINT_COLORS: [number, number, number, number][] = [
  // Basics
  [0, 0, 0, 255], // Black
  [255, 255, 255, 255], // White
  [128, 128, 128, 255], // Gray
  [192, 192, 192, 255], // Silver

  // Reds / Pinks
  [255, 0, 0, 255], // Red
  [220, 50, 80, 255], // Crimson
  [255, 105, 180, 255], // Hot Pink
  [178, 34, 34, 255], // Firebrick

  // Oranges / Yellows
  [255, 140, 0, 255], // Dark Orange
  [255, 200, 0, 255], // Golden Yellow
  [255, 255, 0, 255], // Yellow
  [255, 165, 80, 255], // Coral

  // Greens
  [0, 180, 0, 255], // Green
  [34, 139, 34, 255], // Forest Green
  [0, 210, 140, 255], // Mint
  [144, 238, 144, 255], // Light Green

  // Blues
  [0, 120, 255, 255], // Blue
  [0, 50, 180, 255], // Navy
  [0, 200, 255, 255], // Cyan
  [70, 130, 180, 255], // Steel Blue

  // Purples
  [128, 0, 255, 255], // Purple
  [180, 60, 220, 255], // Violet

  // Browns / Earth
  [139, 90, 43, 255], // Brown
  [210, 180, 140, 255], // Tan
  [245, 220, 180, 255], // Peach
  [100, 65, 30, 255], // Dark Brown
];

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
      <ChatArea />
      <ChatInput />
    </div>
  );
}

function Header() {
  return (
    <div className="hidden [grid-area:header]">
      <h1 className="text-white text-3xl md:text-6xl leading-10">Freud</h1>
    </div>
  );
}

function GameStatus() {
  const { subscribe } = useWS();
  const [gameStatus, setGameStatus] = useState<"idle" | "active" | "finished">(
    "idle",
  );

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roundIntro") {
        setGameStatus("active");
      } else if (data.type === "gameOver") {
        setGameStatus("finished");
      }
    });
  }, [subscribe]);

  return (
    <div className="relative [grid-area:status] flex justify-between items-center bg-surface-2 room-pixelated-border px-2.5">
      <div className="flex flex-col md:flex-row md:gap-2 items-center">
        {/* Timer */}
        <Timer />

        <h2 className="md:text-xl">Friend or Fraud?</h2>
      </div>

      {/* Room status */}
      <span className="absolute left-1/2 -translate-x-1/2 text-lg md:text-2xl uppercase text-text-secondary">
        {gameStatus}
      </span>

      {/* Settings (but this is currently dummy for now) */}
    </div>
  );
}

function Timer() {
  const { subscribe } = useWS();
  const [timeCount, setTimeCount] = useState(0);
  const timeoutRef = useRef<number | undefined>(undefined);

  const decreaseTime = () => {
    setTimeCount((prev) => (prev > 0 ? prev - 1 : 0));
  };

  useEffect(() => {
    if (timeCount > 0) {
      // Play the sound when timer gets to 10
      if (timeCount === 10) {
        play("tickTock");
      }

      timeoutRef.current = setTimeout(decreaseTime, 1000);
    }

    return () => clearTimeout(timeoutRef.current);
  }, [timeCount]);

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roundQuestion") {
        const maxTime = data.payload.question.timeLimit / 1000;
        setTimeCount(maxTime);
      } else if (data.type === "roundOutro") {
        // Stop the tick tock if the round is over (by natural means or by everyone answering on time)
        stop("tickTock");
        clearTimeout(timeoutRef.current);
      }
    });
  }, [subscribe]);

  const pad = useCallback(
    (n: number): string => String(n).padStart(2, "0"),
    [],
  );

  return (
    <div className="relative flex justify-center items-center">
      <img src={Clock} className="size-8 md:size-10 animate-jitter" />

      <div className="flex items-center justify-center absolute size-5 md:size-6.5 translate-x-px translate-y-px rounded-full bg-white text-sm md:text-base">
        {pad(timeCount)}
      </div>
    </div>
  );
}

function PlayersList() {
  const { playerId, hostId, roomPlayers } = usePlayers();

  return (
    <div className="[grid-area:players] flex flex-col gap-y-0.5 md:gap-y-2 players-list overflow-y-scroll">
      {roomPlayers.map((player) => (
        <Player
          key={player.id}
          isMyself={player.id === playerId}
          username={player.username}
          avatarIdx={player.avatarId}
          score={player.score ?? 0}
          isHost={hostId === player.id}
        />
      ))}
    </div>
  );
}

function Player({
  isHost,
  isMyself,
  username,
  avatarIdx,
  score,
}: {
  isHost: boolean;
  isMyself: boolean;
  username: string;
  avatarIdx: number;
  score: number;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-x-3 bg-surface-2 px-2 md:px-3 py-1 md:py-1 pixel-border ${isMyself ? "text-cyan-600" : ""}`}
    >
      <span>#1</span>

      <div className="flex flex-col flex-1">
        <span className="text-sm md:text-base leading-3">
          {usernameShortener(username)} {isMyself && " (You)"}
        </span>
        <span
          className={`text-sm md:text-base leading-3 ${isHost ? "text-amber-500" : ""}`}
        >
          {isHost ? "Room Host" : `${score} points`}
        </span>
      </div>

      <img
        src={images[avatarIdx]}
        className="size-8 md:size-11 animate-jitter"
      />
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

function GameSetup() {
  const { playerRole } = usePlayers();
  const { send, subscribe } = useWS();
  const { copyRoomLink } = useChat();
  const { gameMode, setGameMode, setRoomState, roomCode, setRound } = useRoom();

  // Set a minimum of 2 and a maximum of 12 players
  const [maxPlayers, setMaxPlayers] = useState("4");

  const advanceToConfig = () => {
    if (!gameMode) return;

    setRoomState("config");
    send({
      type: "game",
      body: {
        type: "setGameMode",
        payload: {
          roomId: roomCode,
          gameMode,
        },
      },
    });
  };

  const gameModes = [
    {
      value: "trivia",
      label: "Personal Trivia",
      description: "",
    },
    {
      value: "pictionary",
      label: "Draw & Guess",
      description: "",
    },
    {
      value: "linarov",
      label: "Linarov (coming soon!)",
      description: "",
    },
  ] as const;

  const getListStyle = (idx: number, isSelected: boolean) => {
    if (idx === 2) return "italic text-gray-400 shadow-[4px_4px_0px_gray]";
    if (isSelected) return "border-accent shadow-[4px_4px_0px_#FF6B35]";
    return "shadow-[4px_4px_0px_black]";
  };

  const gameModeLabels = {
    trivia: "Personal Trivia",
    pictionary: "Draw & Guess",
    linarov: "Linarov",
  } as const;

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "gameSetting") {
        const { gameMode, maxPlayers } = data.payload;

        if (maxPlayers) {
          setMaxPlayers(maxPlayers.toString());
        }

        if (gameMode) {
          setGameMode(data.payload.gameMode);
        }
      } else if (data.type === "roundIntro") {
        setRound(data.payload.round + 1);
        // Route the user to the active gameplay once the room state changes
        if (playerRole === "player") {
          setRoomState("active");
        }
      }
    });
  }, [subscribe]);

  return (
    <div className="flex-1 flex flex-col">
      {playerRole === "host" ? (
        <>
          <div className="basis-1/5 py-4">
            <GameSettings players={maxPlayers} setPlayers={setMaxPlayers} />
          </div>

          <div className="border-dashed border" />

          <div className="pt-2 pb-8 px-4 basis-4/5">
            <h1 className="text-2xl text-center my-3">Select Game Mode</h1>

            <ul className="flex flex-col gap-y-4">
              {gameModes.map((mode, idx) => (
                <li
                  key={idx}
                  className={`text-lg border p-1.5 ${getListStyle(idx, gameMode === mode.value)}`}
                >
                  <label
                    className={`flex items-center gap-x-3 ${gameMode === mode.value ? "text-accent" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={gameMode === mode.value}
                      onChange={() => {
                        if (mode.value === gameMode) return;

                        setGameMode(mode.value);
                        play("optionClick");
                      }}
                      className={`${gameMode === mode.value ? "accent" : ""} ${idx == 2 ? "border-gray-400" : ""}`}
                      disabled={idx === 2}
                    />

                    {mode.label}
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex">
            <button
              onClick={advanceToConfig}
              className="py-1 px-3 basis-1/2 surface-pixel-border cursor-pointer bg-accent"
            >
              Next
            </button>

            <button
              onClick={copyRoomLink}
              className="flex items-center justify-center gap-1 bg-surface text-surface-2 py-1 px-3 basis-1/2 surface-pixel-border cursor-pointer"
            >
              <img src={Link} className="h-6 rotate-30 p-1 link-filter" />
              Invite Players
            </button>
          </div>
        </>
      ) : (
        <div className="h-72 flex flex-col items-center justify-center text-center p-3 py-10 text-amber-400 space-y-1.5">
          <p className="text-xl">
            {gameMode
              ? `Game Mode: ${gameModeLabels[gameMode]}`
              : "Waiting for Host to set up the game"}
          </p>
          <p className="text-xl">
            {gameMode ? "The host is setting things up" : "Please wait"}
            <span className="inline-block w-[3ch] text-left animate-ellipsis" />
          </p>
        </div>
      )}

      <div
        className={`${playerRole === "player" ? "absolute z-10 bg-black inset-0 opacity-20" : ""}`}
      />
    </div>
  );
}

function TriviaMode({ isMobile }: { isMobile: boolean }) {
  const { subscribe } = useWS();
  const { setRoomPlayers } = usePlayers();
  const { roomState, setRoomState, round, setRound } = useRoom();

  const [roundQuestion, setRoundQuestion] =
    useState<DistributiveOmit<Question, "answer" | "hint">>();
  const [qSolution, setQSolution] = useState<QuestionAnswer | null>(null);
  const [roundIntroTime, setRoundIntroTime] = useState<number>(0);
  const [roundOutroTime, setRoundOutroTime] = useState<number>(0);

  // There are three possible states for the gameplay area. The first
  // state is the screen that shows the animation for the current round
  // that the players are on, the second is the actual display of the
  // questions and the third is the answerReveal.
  const [gameplayState, setGameplayState] = useState<
    "round" | "question" | "answerReveal"
  >("round");

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roundIntro") {
        setRoomState("active");
        setRound(data.payload.round + 1);
        setRoundIntroTime(data.payload.roundStartDelay);
        setRoundOutroTime(data.payload.roundEndDelay);

        setGameplayState("round");

        // Play the round transition audio
        play("roundTransition");
      } else if (data.type === "roundQuestion") {
        // Update the round question
        setRoundQuestion(data.payload.question);
        setGameplayState("question");
      } else if (data.type === "roundOutro") {
        // Update the player list (to reflect the latest scores)
        // And also reveal the answer at that point
        setRoomPlayers([...data.payload.players]);
        const questionWithAnswer = data.payload.question;

        // Hmmm, this seems really really messy
        setQSolution(() => {
          if (questionWithAnswer.type === "multipleChoice") {
            return {
              type: "multipleChoice",
              answer: questionWithAnswer.answer,
            };
          } else if (questionWithAnswer.type === "T/F") {
            return {
              type: "T/F",
              answer: questionWithAnswer.answer,
            };
          } else {
            return {
              type: "fillInBlank",
              answer: questionWithAnswer.answer,
            };
          }
        });
        setGameplayState("answerReveal");
      } else if (data.type === "gameOver") {
        setRoomState("finished");
        setRoomPlayers([...data.payload.players]);
      }
    });
  }, [subscribe]);

  return (
    <div className="">
      {roomState === "config" && <TriviaSetup mobileMode={isMobile} />}
      {roomState === "active" && (
        <TriviaGameplay
          currentRound={round}
          playState={gameplayState}
          setPlayState={setGameplayState}
          introTime={roundIntroTime}
          outroTime={roundOutroTime}
          currentQuestion={roundQuestion!}
          // Question solution only exists at the end of each round
          questionSolution={qSolution}
        />
      )}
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
    if (pImage.mode === "sobel") return;

    const ctx = canvasContextRef.current;
    const canvasElem = canvasRef.current;
    if (!ctx || !canvasElem) return;

    const duration = 10_000;

    // Configs to test
    ctx.strokeStyle = "black";
    // ctx.fillRect(0, 0, canvasElem.width, canvasElem.height);
    // ctx.fillStyle = "black";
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

const STROKE_WEIGHTS = [5, 8, 12, 18, 25] as const;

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

function TriviaGameplay({
  playState,
  setPlayState,
  introTime,
  // outroTime,
  currentRound,
  currentQuestion,
  questionSolution,
}: {
  playState: "round" | "question" | "answerReveal";
  setPlayState: Dispatch<SetStateAction<"round" | "question" | "answerReveal">>;
  introTime: number;
  outroTime: number;
  currentRound: number;
  questionSolution: QuestionAnswer | null;
  currentQuestion: DistributiveOmit<Question, "answer" | "hint">;
}) {
  const { subscribe } = useWS();
  const { playerId, playerRole, roomPlayers } = usePlayers();

  const [correctStatus, setCorrectStatus] = useState<boolean | null>(null);
  const statusClass =
    correctStatus === true ? "correct" : correctStatus === false ? "wrong" : "";

  // Whenever round changes, then the playState should start at "round"
  useEffect(() => {
    // Reset the correctStatus at the start of each round
    setCorrectStatus(null);

    if (playState !== "round") setPlayState("round");
  }, [currentRound]);

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "answerGrade") {
        const correctStatus = data.payload.isCorrect;
        setCorrectStatus(correctStatus);

        // For wrong answers, only the players get the "annoying" sound effect
        if (correctStatus === false) {
          play("wrong");
        } else {
          play("correct");
        }
      }
    });
  }, [subscribe]);

  const getHostWaitingScreenText = useMemo(() => {
    if (roomPlayers.length <= 2) {
      // Get the player
      const player = roomPlayers.filter((p) => p.id !== playerId)[0];
      return `${player?.username} is answering...`;
    }

    return "Players are answering...";
  }, [roomPlayers]);

  return (
    <div className={`relative h-72 max-h-90 overflow-scroll ${statusClass}`}>
      {playState === "round" && (
        <RoundTransition introTime={introTime} currRound={currentRound} />
      )}

      {playState === "question" && playerRole === "player" && (
        <div className="flex flex-col min-h-0 items-center space-y-1 p-5">
          {currentQuestion.type === "multipleChoice" && (
            <MultipleChoiceQuestion
              mcq={currentQuestion}
              currRound={currentRound}
            />
          )}
          {currentQuestion.type === "fillInBlank" && (
            <FillInBlankQuestion
              fibQ={currentQuestion}
              currRound={currentRound}
            />
          )}

          {currentQuestion.type === "T/F" && (
            <TrueFalseQuestion tfQ={currentQuestion} currRound={currentRound} />
          )}
        </div>
      )}

      {playState === "question" && playerRole === "host" && (
        <div className="flex items-center justify-center text-center text-3xl text-accent p-4 h-full">
          {getHostWaitingScreenText}
        </div>
      )}

      {playState === "answerReveal" && questionSolution && (
        <AnswerReveal question={currentQuestion} answer={questionSolution} />
      )}
    </div>
  );
}

function RoundTransition({
  introTime,
  currRound,
}: {
  introTime: number;
  currRound: number;
}) {
  const currRoundText = `Round ${currRound}`;
  return (
    <div className="flex items-center justify-center absolute inset-0 z-10 bg-surface opacity-90 text-center">
      <div>
        <span
          className="inline-block text-5xl text-accent overflow-hidden whitespace-nowrap border-r-4 border-accent mx-auto my-0"
          style={{
            animation: `typing ${introTime / 1000 - 0.5}s steps(${currRoundText.length}, end) forwards, blink 0.5s step-end 6`,
          }}
        >
          {currRoundText}
        </span>
      </div>
    </div>
  );
}

function MultipleChoiceQuestion({
  mcq,
  currRound,
}: {
  currRound: number;
  mcq: Extract<Question, { type: "multipleChoice" }>;
}) {
  const { send } = useWS();
  const { playerId } = usePlayers();
  const { roomCode } = useRoom();
  const [selectedOption, setSelectedOption] = useState<number>();

  useEffect(() => {
    if (selectedOption === undefined) return;

    send({
      type: "game",
      body: {
        type: "submitAnswer",
        payload: {
          playerId,
          round: currRound - 1,
          roomId: roomCode,
          answer: selectedOption,
        },
      },
    });
  }, [selectedOption]);

  return (
    <>
      <h1 className="text-lg text-surface">
        <span className="text-accent">Question:</span> {mcq.description}
      </h1>
      <ul className="space-y-1.5">
        {mcq.options.map((option, idx) => (
          <li key={`${option}-${idx}`}>
            <label className="flex gap-x-1 items-center">
              <input
                type="checkbox"
                checked={idx === selectedOption}
                onChange={() => {
                  // Once user has already selected an option, prevent any further
                  // changes
                  if (selectedOption) return;
                  setSelectedOption(idx);
                }}
              />
              {option}
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}

function FillInBlankQuestion({
  fibQ,
  currRound,
}: {
  currRound: number;
  fibQ: Extract<Question, { type: "fillInBlank" }>;
}) {
  const { send } = useWS();
  const { playerId } = usePlayers();
  const { roomCode } = useRoom();

  // Allow user to submit only once
  const [hasSubmitted, setHasSubmitted] = useState(false);

  return (
    <>
      <h1 className="text-lg text-surface">
        <span className="text-accent">Question:</span> {fibQ.description}
      </h1>

      <input
        autoFocus
        enterKeyHint="send"
        className="mt-5 border-b text-center w-full outline-0"
        placeholder="Enter answer here..."
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();

            // Prevent empty strings from being sent to the server
            if (!e.currentTarget.value || hasSubmitted) return;

            send({
              type: "game",
              body: {
                type: "submitAnswer",
                payload: {
                  playerId,
                  round: currRound - 1,
                  roomId: roomCode,
                  answer: e.currentTarget.value,
                },
              },
            });

            setHasSubmitted(true);
          }
        }}
      />
    </>
  );
}

function TrueFalseQuestion({
  tfQ,
  currRound,
}: {
  currRound: number;
  tfQ: Extract<Question, { type: "T/F" }>;
}) {
  const { send } = useWS();
  const { playerId } = usePlayers();
  const { roomCode } = useRoom();
  const [selectedOption, setSelectedOption] = useState<boolean>();

  useEffect(() => {
    if (selectedOption === undefined) return;

    // Send the selected answer to the server for grading
    send({
      type: "game",
      body: {
        type: "submitAnswer",
        payload: {
          playerId,
          round: currRound - 1,
          roomId: roomCode,
          answer: selectedOption,
        },
      },
    });
  }, [selectedOption]);

  return (
    <>
      <h1 className="text-lg text-surface">
        <span className="text-accent">Question:</span> {tfQ.description}
      </h1>
      <ul className="space-y-1.5">
        <li>
          <label className="flex gap-x-1 items-center">
            <input
              type="checkbox"
              checked={selectedOption === true}
              onChange={() => {
                // Once user has already selected an option, prevent any further
                // changes
                if (selectedOption !== undefined) return;
                setSelectedOption(true);
              }}
            />
            True
          </label>
        </li>

        <li>
          <label className="flex gap-x-1 items-center">
            <input
              type="checkbox"
              checked={selectedOption === false}
              onChange={() => {
                // Once user has already selected an option, prevent any further
                // changes
                if (selectedOption !== undefined) return;
                setSelectedOption(false);
              }}
            />
            False
          </label>
        </li>
      </ul>
    </>
  );
}

function TriviaSetup({ mobileMode }: { mobileMode: boolean }) {
  const { send, subscribe } = useWS();
  const { roomCode } = useRoom();
  const { setMessages } = useChat();
  const { pauseAudio } = useMusicTheme();
  const { playerRole, roomPlayers } = usePlayers();

  // State variable to hold the created questions
  const [createdQuestions, setCreatedQuestions] = useState<Question[]>([]);
  const [showMinQuestionsWarning, setShowMinQuestionsWarning] = useState(false);

  const startGame = () => {
    if (createdQuestions.length >= 2 && roomPlayers.length >= 2) {
      send({
        type: "game",
        body: {
          type: "createQuestions",
          payload: { roomId: roomCode, questions: createdQuestions },
        },
      });

      return;
    }

    if (createdQuestions.length < 5) {
      setShowMinQuestionsWarning(true);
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
    }
  };

  useEffect(() => {
    return subscribe((data) => {
      // For now, rounds are automatic by default
      // Perhaps we should also guard this to prevent non-hosts from
      // triggering a round start. Right now, the guarding is implicit
      // given that only hosts would receive this event because they are
      // the only ones that can create questions.
      if (data.type === "questionsCreated") {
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
    playerRole === "host" && (
      <QuestionsPanel
        beginGame={startGame}
        mobileMode={mobileMode}
        questionsCreated={createdQuestions}
        setQuestionsCreated={setCreatedQuestions}
        isQuestionsWarning={showMinQuestionsWarning}
        setIsQuestionsWarning={setShowMinQuestionsWarning}
      />
    )
  );
}

function AnswerReveal({
  question,
  answer,
  // playerAnswers,
}: {
  question: DistributiveOmit<Question, "answer" | "hint">;
  answer: QuestionAnswer;
  // playerAnswers: {
  //   username: string;
  //   answer: number | string | boolean | null;
  //   isCorrect: boolean;
  // }[];
}) {
  return (
    <div className="flex flex-col md:flex-row gap-4 p-5 h-full">
      {/* Question with correct answer highlighted (Stacked on mobile and on the left column on desktop) */}
      <div className="flex-1 flex flex-col space-y-1">
        <h1 className="py-3 text-success text-center font-bold text-xl">
          Correct Answer:
        </h1>

        {question.type === "multipleChoice" &&
          answer.type === "multipleChoice" && (
            <>
              <h1 className="text-lg text-surface">
                <span className="text-accent">Question:</span>{" "}
                {question.description}
              </h1>
              <ul className="space-y-1.5">
                {question.options.map((option, idx) => (
                  <li
                    key={`${option}-${idx}`}
                    className={`px-2 py-1 ${idx === answer.answer ? "bg-green-800/40 border border-green-500" : ""}`}
                  >
                    <label className="flex gap-x-1 items-center">
                      <input
                        type="checkbox"
                        checked={idx === answer.answer}
                        disabled
                      />
                      {option}
                    </label>
                  </li>
                ))}
              </ul>
            </>
          )}

        {question.type === "fillInBlank" && answer.type === "fillInBlank" && (
          <>
            <h1 className="text-lg text-surface">
              <span className="text-accent">Question:</span>{" "}
              {question.description}
            </h1>
            <div className="mt-5 border-b border-green-500 text-center w-full text-green-400 text-lg font-bold py-1">
              {answer.answer}
            </div>
          </>
        )}

        {question.type === "T/F" && answer.type === "T/F" && (
          <>
            <h1 className="text-lg text-surface">
              <span className="text-accent">Question:</span>{" "}
              {question.description}
            </h1>
            <ul className="space-y-1.5">
              {[true, false].map((value) => (
                <li
                  key={String(value)}
                  className={`px-2 py-1 ${value === answer.answer ? "bg-green-800/40 border border-green-500" : ""}`}
                >
                  <label className="flex gap-x-1 items-center">
                    <input
                      type="checkbox"
                      checked={value === answer.answer}
                      disabled
                    />
                    {value ? "True" : "False"}
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* Right: Player answers */}
      {/* <div className="flex-1 md:max-w-xs">
        <h3 className="text-text-secondary font-bold mb-2">Player Answers</h3>
        <div className="space-y-1.5">
          {playerAnswers.map((p) => (
            <div
              key={p.username}
              className={`flex items-center justify-between px-2 py-1 dark-pixel-border ${p.isCorrect ? "bg-green-800/20" : ""}`}
            >
              <span>{p.username}</span>
              <div className="flex items-center gap-x-2">
                <span className="text-text-secondary text-sm">
                  {p.answer === null
                    ? "No answer"
                    : question.type === "multipleChoice"
                      ? question.options[p.answer as number] ?? "—"
                      : question.type === "T/F"
                        ? p.answer ? "True" : "False"
                        : String(p.answer)}
                </span>
                <span>{p.isCorrect ? "✓" : "✗"}</span>
              </div>
            </div>
          ))}
        </div>
      </div> */}
    </div>
  );
}

function FinalLeaderboard({ players }: { players: Player[] }) {
  const { hostId } = usePlayers();
  const playersWithoutHost = players.filter((player) => player.id !== hostId);
  const sortedPlayers = [...playersWithoutHost].sort(
    (a, b) => b.score - a.score,
  );
  const lastPlace = sortedPlayers[sortedPlayers.length - 1];

  const getAnimationConfig = (index: number, total: number) => {
    const isWinner = index === 0;
    const isFraud = index === total - 1;

    // Duration: winner 3s, fraud 2s, everyone else 0.4s
    const duration = isWinner ? 3 : isFraud ? 2 : 0.4;

    // Calculate delay: sum of all previous durations
    let delay = 0;
    for (let i = 0; i < index; i++) {
      const prevIsWinner = i === 0;
      delay += prevIsWinner ? 3 : 0.4;
      // const prevIsFraud = i === total - 1;
    }

    return { duration, delay };
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 items-center p-3 px-6 overflow-scroll">
      <div className="text-center">
        <h2 className="font-ps2p">Game over!</h2>
        <p className="text-xl">Final standings</p>
      </div>

      <ul className="w-full space-y-2 text-lg leading-tight">
        {sortedPlayers.map((player, index) => {
          const { duration, delay } = getAnimationConfig(
            index,
            sortedPlayers.length,
          );

          return (
            <li
              key={player.id}
              className={`flex justify-between border px-2 py-0.5 ${player.id === lastPlace.id ? "text-failure" : ""} ${index === 0 ? "text-success" : ""}`}
              style={{
                animation: `slideUp ${duration}s ease-out ${delay}s both`,
              }}
              onAnimationStart={() => {
                // During the animation, play necessary sound effects
                if (index === 0) {
                  play("gameWinner");
                } else if (index === sortedPlayers.length - 1) {
                  play("gameLoser");
                }
              }}
              onAnimationEnd={() => {
                // On animation end, play the fraud reveal sound effect for the loser
                if (
                  sortedPlayers.length !== 1 &&
                  index === sortedPlayers.length - 1
                ) {
                  setTimeout(() => {
                    play("fraudReveal");
                  }, 500);
                }
              }}
            >
              <div className="flex gap-x-1">
                <div className="rank-badge w-5">
                  {index === 0 ? (
                    "★"
                  ) : lastPlace.id !== player.id ? (
                    `#${index + 1}`
                  ) : (
                    <div className="h-5 py-2">
                      <img className="p-2 object-cover skull-filter" />
                    </div>
                  )}
                </div>

                <div className="">
                  <p className="">{player.username}</p>
                  <p className="">
                    {player.id === lastPlace.id && sortedPlayers.length !== 1
                      ? "FRAUD DETECTED"
                      : `${toOrdinal(index + 1)} place`}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="">{player.score}</p>
                <p className="score-label">
                  {player.id === lastPlace.id ? "oof points" : "points"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 mb-3 space-x-2">
        <button className="bg-accent p-1 px-3">Play again</button>
        <button className="bg-surface text-surface-2 p-1 px-3">Exit</button>
      </div>
    </div>
  );
}

function GameSettings({
  players,
  setPlayers,
}: {
  players: string;
  setPlayers: Dispatch<SetStateAction<string>>;
}) {
  const { send } = useWS();
  const { roomCode } = useRoom();

  const triggerSocketSend = (arg: string) => {
    send({
      type: "game",
      body: {
        type: "updateMaxPlayers",
        payload: {
          roomId: roomCode,
          maxPlayers: Number(arg),
        },
      },
    });
  };
  const decreaseMaxPlayers = () => {
    const parsedVal = parseInt(players);
    if (isNaN(parsedVal)) return "";
    const val = (parsedVal !== 2 ? parsedVal - 1 : parsedVal).toString();
    setPlayers(val);
    triggerSocketSend(val);
  };

  const increaseMaxPlayers = () => {
    const parsedVal = parseInt(players);
    if (isNaN(parsedVal)) return "";

    const val = (parsedVal !== 12 ? parsedVal + 1 : parsedVal).toString();
    setPlayers(val);
    triggerSocketSend(val);
  };

  const handleMaxPlayersInput = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);

    if (isNaN(value)) {
      setPlayers("");
      return;
    }

    const val = value.toString();
    setPlayers(val);
    triggerSocketSend(val);
  };

  const handleInputBlur = () => {
    const maxPlayersNum = Number(players);

    if (maxPlayersNum >= 2 && maxPlayersNum <= 12) {
      return;
    }

    setPlayers(clamp(maxPlayersNum, 2, 12).toString());
  };

  return (
    <div className="flex justify-between items-center px-4 py-2">
      <span className="text-lg">Max Players</span>

      <div className="flex items-center gap-x-1 text-lg">
        <div onClick={decreaseMaxPlayers}>[ - ]</div>

        <input
          type="number"
          min={2}
          max={12}
          value={players}
          onChange={handleMaxPlayersInput}
          onBlur={handleInputBlur}
          className="flex-1 outline-0 text-center px-8 text-surface-2 bg-surface border-dashed border border-surface-2"
        />

        <div onClick={increaseMaxPlayers}>[ + ]</div>
      </div>
    </div>
  );
}

function QuestionsPanel({
  isQuestionsWarning,
  setIsQuestionsWarning,
  questionsCreated,
  setQuestionsCreated,
  mobileMode,
  beginGame,
}: {
  mobileMode: boolean;
  beginGame: () => void;
  isQuestionsWarning: boolean;
  questionsCreated: Question[];
  setIsQuestionsWarning: Dispatch<SetStateAction<boolean>>;
  setQuestionsCreated: Dispatch<SetStateAction<Question[]>>;
}) {
  // This is the tab which is only used in "mobile" mode
  const [activeTab, setActiveTab] = useState<"customQ" | "createdQ">("customQ");

  // This represents the state of the question being created
  const [activeQuestion, setActiveQuestion] = useState<Question>(() =>
    defaultQuestion("multipleChoice"),
  );

  const [dynamicQuestionOptions, setDynamicQuestionOptions] = useState<
    string[]
  >(["", ""]);

  const [timeLimit, setTimeLimit] = useState<number | string>("30");
  const [validationErrors, setValidationErrors] =
    useState<PartialQuestionKeys>();

  //=============================== TEMPORARY ====================================//
  const { roomCode } = useRoom();
  const { setMessages } = useChat();
  const copyInviteLink = () => {
    if (!roomCode) return;

    const roomLink = window.origin + "?" + roomCode;
    navigator.clipboard.writeText(roomLink);
    const message = {
      type: "copiedLink",
      msg: "Room link copied to clipboard!",
    } as const;
    setMessages((prev) => [...prev, message]);
  };
  //==============================================================================//

  const createQuestion = (q: Question) => {
    const result = submissionQuestionSchema.safeParse(q);

    if (!result.success) {
      const errors = z.flattenError(result.error).fieldErrors;
      setValidationErrors(errors);
      return;
    }

    // Change the time limit to be in ms before adding to created questions
    activeQuestion.timeLimit = activeQuestion.timeLimit * 1000;

    setValidationErrors(undefined);
    // If the question was parsed successfully, then update the created questions array
    // and switch the active question back to default and other relevant state variables
    const updatedQuestions = [...questionsCreated, activeQuestion];
    setQuestionsCreated(updatedQuestions);
    setActiveQuestion(defaultQuestion("multipleChoice"));
    setDynamicQuestionOptions(["", ""]);
    setTimeLimit("");

    setIsQuestionsWarning(updatedQuestions.length < 5 ? true : false);
  };

  return (
    <div
      className={`h-100 md:max-h-150 flex flex-col min-h-0 md:space-y-3 ${mobileMode ? "" : "p-5"}`}
    >
      <div className="px-3 py-2">
        <h2 className="text-2xl leading-4">Create Your Questions</h2>
        <span className="text-text-secondary font-bold">
          {/* Use the questions builder below to create 5-20 questions about yourself. */}
          {/* Create 5-20 questions about yourself using the builder below. */}
          Build 5-20 personal questions about yourself. Make them guessable.
        </span>
      </div>

      {mobileMode && (
        <div className="flex">
          <div
            onClick={() => setActiveTab("customQ")}
            className={`basis-1/2 text-center border-b-surface ${activeTab === "customQ" ? "border-b-2" : ""}`}
          >
            Custom Question
          </div>
          <div
            onClick={() => setActiveTab("createdQ")}
            className={`basis-1/2 text-center border-b-surface ${activeTab === "createdQ" ? "border-b-2" : ""}`}
          >
            Created Questions ({questionsCreated.length})
          </div>
        </div>
      )}

      <div className="flex-1 min-h-0 flex justify-between gap-x-5">
        {(!mobileMode || (mobileMode && activeTab === "customQ")) && (
          <div className="basis-full flex flex-col space-y-3">
            <div className="h-full overflow-y-auto [scrollbar-width:none] p-3">
              {!mobileMode && <h3 className="text-lg">Custom Question</h3>}
              <form className="mt-1 md:mt-0 space-y-3.5">
                <div className="">
                  <div className="flex flex-col">
                    <label className="text-text-secondary-2">
                      Question Description
                    </label>
                    <textarea
                      key={activeQuestion.description}
                      defaultValue={activeQuestion.description}
                      onBlur={(e) =>
                        setActiveQuestion({
                          ...activeQuestion,
                          description: e.target.value,
                        })
                      }
                      placeholder="What is my last name?"
                      className="px-2 py-1 border border-text-secondary overflow-y-auto max-h-62.5 resize-none outline-0"
                    />
                  </div>
                  {validationErrors?.description && (
                    <div className="max-h-8">
                      <p className="text-sm text-failure">
                        {validationErrors.description?.[0]}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col">
                  <div>
                    <span className="text-text-secondary-2">Question Type</span>
                    <div className="flex gap-2.5">
                      {(
                        [
                          { label: "Multiple Choice", type: "multipleChoice" },
                          { label: "Fill in the Blank", type: "fillInBlank" },
                          { label: "True/False", type: "T/F" },
                        ] as const
                      ).map((qType) => (
                        <label
                          key={qType.type}
                          className="flex items-center gap-x-1"
                        >
                          <input
                            type="checkbox"
                            checked={activeQuestion.type === qType.type}
                            onChange={() => {
                              // Do nothing if the user clicks on an input field that is already selected
                              if (activeQuestion.type === qType.type) return;

                              setActiveQuestion(
                                defaultQuestion(qType.type, activeQuestion),
                              );
                            }}
                          />
                          {qType.label}
                        </label>
                      ))}
                    </div>
                  </div>
                  {validationErrors?.type && (
                    <div className="max-h-8">
                      <p className="text-sm text-failure">
                        {validationErrors.type?.[0]}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col">
                  <div>
                    <span className="text-text-secondary-2">
                      Question Difficulty
                    </span>
                    <div className="flex gap-2.5">
                      {(
                        [
                          { label: "Easy", difficulty: "EASY" },
                          { label: "Medium", difficulty: "MEDIUM" },
                          { label: "Hard", difficulty: "HARD" },
                        ] as const
                      ).map((qD) => (
                        <label
                          key={qD.difficulty}
                          className="flex items-center gap-x-1"
                        >
                          <input
                            type="checkbox"
                            checked={
                              activeQuestion.difficulty === qD.difficulty
                            }
                            onChange={() => {
                              if (activeQuestion.difficulty === qD.difficulty)
                                return;

                              setActiveQuestion({
                                ...activeQuestion,
                                difficulty: qD.difficulty,
                              } as Question);
                            }}
                          />
                          {qD.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  {validationErrors?.difficulty && (
                    <div className="max-h-8">
                      <p className="text-sm text-failure">
                        {validationErrors.difficulty?.[0]}
                      </p>
                    </div>
                  )}
                </div>

                <div className="">
                  <div className="flex flex-col">
                    <span className="text-text-secondary-2">
                      Time Limit (15 - 60 seconds)
                    </span>

                    <input
                      min={15}
                      max={60}
                      type="number"
                      placeholder="30"
                      value={timeLimit}
                      className="px-3 text-lg border border-text-secondary w-fit outline-0"
                      onChange={(e) => {
                        let value = parseInt(e.target.value);
                        if (isNaN(value)) {
                          setTimeLimit("");
                          return;
                        }

                        setTimeLimit(value);
                        setActiveQuestion({
                          ...activeQuestion,
                          timeLimit: value,
                        });
                      }}
                      onBlur={() => {
                        // We use a clamp function so constrain the value to within the range "15 - 60"

                        // If the timelimit is in the specified range, then do nothing
                        if (
                          activeQuestion.timeLimit >= 15 &&
                          activeQuestion.timeLimit <= 60
                        ) {
                          return;
                        }

                        const boundedTimeLimit = clamp(
                          activeQuestion.timeLimit,
                          15,
                          60,
                        );

                        setTimeLimit(boundedTimeLimit);
                        setActiveQuestion({
                          ...activeQuestion,
                          timeLimit: boundedTimeLimit,
                        });
                      }}
                    />
                  </div>

                  {validationErrors?.timeLimit && (
                    <div className="transition-all duration-200 ease-in-out max-h-8">
                      <p className="text-sm text-failure">
                        {validationErrors.timeLimit?.[0]}
                      </p>
                    </div>
                  )}
                </div>

                {activeQuestion.type === "multipleChoice" && (
                  <>
                    <div className="space-y-2">
                      <h3 className="text-text-secondary-2">
                        Select the Correct Answer
                      </h3>

                      {dynamicQuestionOptions.map((option, idx) => (
                        <div
                          key={`${String.fromCharCode(65 + idx)}-${idx}`}
                          className="flex items-center gap-x-2"
                        >
                          <input
                            type="checkbox"
                            checked={activeQuestion.answer === idx}
                            onChange={() => {
                              // Prevent user from toggling off their selection
                              if (activeQuestion.answer === idx) return;

                              setActiveQuestion({
                                ...activeQuestion,
                                answer: idx,
                              });
                            }}
                          />

                          <div className="flex items-center gap-x-2 w-full">
                            <label>
                              Option {String.fromCharCode(65 + idx)}
                            </label>
                            <input
                              key={option}
                              defaultValue={option}
                              onBlur={(e) => {
                                const value = e.target.value;
                                dynamicQuestionOptions[idx] = value;

                                setActiveQuestion({
                                  ...activeQuestion,
                                  options: dynamicQuestionOptions,
                                });
                              }}
                              className="flex-1 border border-text-secondary px-2 text-lg outline-0"
                              placeholder={`Enter option ${idx + 1}...`}
                            />
                          </div>

                          {dynamicQuestionOptions.length !== 2 && (
                            <div
                              onClick={() => {
                                if (dynamicQuestionOptions.length === 2) return;
                                // Show the delete icons and allow for delete functionality otherwise

                                setDynamicQuestionOptions(
                                  dynamicQuestionOptions.filter(
                                    (_, optionIdx) => optionIdx !== idx,
                                  ),
                                );
                              }}
                              className="animate-jitter cursor-pointer"
                            >
                              <DeleteIcon className="size-4" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col">
                      {validationErrors?.answer && (
                        <div className="max-h-8">
                          <p className="text-sm text-failure">
                            {validationErrors.answer?.[0]}
                          </p>
                        </div>
                      )}

                      {validationErrors?.options && (
                        <div className="max-h-8">
                          <p className="text-sm text-failure">
                            {validationErrors.options?.[0]}
                          </p>
                        </div>
                      )}
                    </div>

                    {dynamicQuestionOptions.length !== 6 && (
                      <div
                        onClick={() => {
                          // Basically just push an empty string to the dynamic options state
                          setDynamicQuestionOptions([
                            ...dynamicQuestionOptions,
                            "",
                          ]);
                        }}
                        className="text-lg cursor-pointer"
                      >
                        [+ Add Option (max of 6)]
                      </div>
                    )}
                  </>
                )}

                {activeQuestion.type === "fillInBlank" && (
                  <div>
                    <div className="flex flex-col">
                      <h3 className="text-text-secondary-2">Enter Answer</h3>
                      <input
                        value={activeQuestion.answer ?? ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          setActiveQuestion({
                            ...activeQuestion,
                            answer: value,
                          });
                        }}
                        placeholder="Agatsuma"
                        className="px-3 border border-text-secondary text-lg w-full outline-0"
                      />
                    </div>

                    {validationErrors?.answer && (
                      <div className="max-h-8">
                        <p className="text-sm text-failure">
                          {validationErrors.answer?.[0]}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeQuestion.type === "T/F" && (
                  <div>
                    <div>
                      <h3 className="text-text-secondary-2">
                        Choose Correct Answer
                      </h3>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={activeQuestion.answer === true}
                            onChange={() => {
                              if (activeQuestion.answer === true) return;
                              setActiveQuestion({
                                ...activeQuestion,
                                answer: true,
                              });
                            }}
                          />
                          True
                        </div>

                        <div className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={activeQuestion.answer === false}
                            onChange={() => {
                              if (activeQuestion.answer === false) return;
                              setActiveQuestion({
                                ...activeQuestion,
                                answer: false,
                              });
                            }}
                          />
                          False
                        </div>
                      </div>
                    </div>

                    {validationErrors?.answer && (
                      <div className="max-h-8">
                        <p className="text-sm text-failure">
                          {validationErrors.answer?.[0]}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {(activeQuestion.type === "multipleChoice" ||
                  activeQuestion.type === "fillInBlank" ||
                  activeQuestion.type === "T/F") && (
                  <div>
                    <div>
                      <h3 className="text-text-secondary-2">
                        Enter Hint (Optional)
                      </h3>
                      <input
                        value={activeQuestion.hint ?? ""}
                        onChange={(e) => {
                          const value = e.target.value;

                          if (value === "") {
                            // Remove the hint from the object
                            const { hint, ...rest } = activeQuestion;

                            setActiveQuestion({
                              ...rest,
                            });
                          }

                          setActiveQuestion({
                            ...activeQuestion,
                            hint: value,
                          });
                        }}
                        placeholder="The second aura farmer in Demon Slayer!"
                        className="px-3 border border-text-secondary text-lg w-full outline-0"
                      />
                    </div>

                    {validationErrors?.hint && (
                      <div className="max-h-8">
                        <p className="text-sm text-failure">
                          {validationErrors.hint?.[0]}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </form>
            </div>

            <div className="flex">
              <button
                onClick={() => createQuestion(activeQuestion)}
                className="py-1 px-3 basis-2/3 surface-pixel-border cursor-pointer bg-accent"
              >
                Add Question
              </button>

              <button
                onClick={copyInviteLink}
                className="flex items-center justify-center gap-1 bg-surface text-surface-2 py-1 px-3 basis-1/3 surface-pixel-border cursor-pointer"
              >
                <img src={Link} className="h-6 rotate-30 p-1 link-filter" />
                Invite
              </button>
            </div>
          </div>
        )}

        {(!mobileMode || (mobileMode && activeTab === "createdQ")) && (
          <div className="basis-full md:basis-2/5 min-w-0 min-h-44 flex flex-col justify-between space-y-2">
            <div className="flex-1 overflow-y-auto [scrollbar-width:none]">
              {!mobileMode && `Created Questions (${questionsCreated.length})`}
              <div className="flex flex-col space-y-3 px-3 py-3">
                {mobileMode && questionsCreated.length === 0 && (
                  <p className="text-center">No Questions created yet</p>
                )}
                {isQuestionsWarning && (
                  <span className="text-red-400">
                    Create at least 5 questions to start the game! (
                    {5 - questionsCreated.length} left)
                  </span>
                )}
                {questionsCreated.map((q, idx) => (
                  <div
                    key={`${q.description}-${idx}`}
                    className="flex gap-x-1.5"
                  >
                    <div className="px-1 dark-pixel-border w-full overflow-hidden whitespace-nowrap text-ellipsis">
                      {q.description}
                    </div>

                    <div
                      onClick={() => {
                        // Delete the question from the createdQuestions
                        const updatedQuestionsCreated = questionsCreated.filter(
                          (_q, qIdx) => qIdx !== idx,
                        );
                        setQuestionsCreated(updatedQuestionsCreated);
                      }}
                      className="cursor-pointer"
                    >
                      <div className="animate-jitter">
                        <DeleteIcon className="size-4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <button
                onClick={beginGame}
                className="bg-accent/60 py-1 px-3 w-full accent-pixel-border cursor-pointer"
              >
                Start Game!
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ChatBubbles() {
  const { subscribe } = useWS();
  const [messageStack, setMessageStack] = useState<
    (UserChatMessage & { id: number })[]
  >([]);

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "chatMessage") {
        if (data.payload.type === "userMessage") {
          const newChat = data.payload;

          // Construct a new message from this (based on the current timestamp)
          const currentTimeStamp = Date.now();
          const uniqueChat = {
            id: currentTimeStamp,
            ...newChat,
          };

          // Append this latest message to the message stack and then set to
          // automatically disappear after 3 seconds.
          setMessageStack((prev) => [...prev, uniqueChat]);

          const messageAutoDelete = () => {
            setMessageStack((prev) =>
              prev.filter((msg) => msg.id !== currentTimeStamp),
            );
          };

          setTimeout(messageAutoDelete, 1500);
        }
      }
    });
  }, [subscribe]);

  return (
    <div className="flex flex-col-reverse h-full justify-start items-end gap-y-1 absolute inset-0 pointer-events-none">
      {messageStack.map((msg) => (
        <div
          key={`${msg.id}-${msg.author}-${msg.msg.length}`}
          className="flex gap-x-1 bg-surface-2 px-1.5 py-1 border"
        >
          <span className="font-bold">{msg.author}:</span>
          <span className="truncate">
            {" "}
            {msg.msg.length > 20 ? `${msg.msg.slice(0, 20)}...` : msg.msg}{" "}
          </span>
        </div>
      ))}
    </div>
  );
}

function ChatArea() {
  const { subscribe } = useWS();
  const { messages, setMessages } = useChat();
  const { roomPlayers, setRoomPlayers } = usePlayers();

  // Mirror roomPlayers in a ref so the socket message subscriber can read
  // the latest value without adding it to the effect's dependency array
  const roomPlayersRef = useRef(roomPlayers);
  const chatAreaRef = useRef<HTMLDivElement | null>(null);

  // Side effect for syncing the playersRef to the roomPlayers
  useEffect(() => {
    roomPlayersRef.current = roomPlayers;
  }, [roomPlayers]);

  useEffect(() => {
    return subscribe((data: AppMessageRes) => {
      if (data.type === "chatMessage" && data.payload.type !== "ack") {
        setMessages((prev) => [...prev, data.payload]);

        // Play chat notification for only userMessages
        if (data.payload.type === "userMessage") {
          play("chatNotification");
        }
      } else if (data.type === "playerLeave") {
        // Get the username of the player who left
        const departedPlayer = roomPlayersRef.current.find(
          (player) => player.id === data.payload.id,
        );
        const departedMsg = {
          type: "leftRoom",
          msg: `${usernameShortener(departedPlayer?.username ?? "")} left the room!`,
        } as const;

        setMessages((prev) => [...prev, departedMsg]);

        // Now, update the room players state
        setRoomPlayers((players) =>
          players.filter((player) => player.id !== data.payload.id),
        );

        // Play the player exit sound effect
        play("roomLeave");
      } else if (data.type === "playerJoin") {
        // Update the room players state
        setRoomPlayers((prev) => [...prev, data.payload]);

        // Get the username of the player who just joined
        const joinMsg = {
          type: "joinRoom",
          msg: `${usernameShortener(data.payload.username)} joined the room!`,
        } as const;
        setMessages((prev) => [...prev, joinMsg]);

        // Play the join sound effect
        play("roomJoin");
      }
    });
  }, [subscribe]);

  useEffect(() => {
    if (!chatAreaRef.current) return;

    const scrollableHeight =
      chatAreaRef.current.scrollHeight - chatAreaRef.current.clientHeight;

    if (scrollableHeight > 0) {
      chatAreaRef.current.scrollTo({
        top: scrollableHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const textColorPicker = useCallback((type: ChatMessage["type"]) => {
    switch (type) {
      case "joinRoom":
        return "text-join";
      case "leftRoom":
      case "multiplayerReminder":
      case "imageProcessingError":
        return "text-leave";
      case "roomOwner":
        return "text-owner";
      case "userMessage":
        return "text-text-secondary-2";
      case "activeQuestion":
        return "text-active-question";
      case "copiedLink":
        return "text-[#64B5F6]";
      case "correctGuess":
        return "text-success";
    }
  }, []);

  return (
    <div
      ref={chatAreaRef}
      className="[grid-area:chat] bg-surface-2 chat pixel-border text-[13px] overflow-y-scroll"
    >
      {messages.map((message, idx) => (
        <p
          key={idx}
          className={`${(idx + 1) % 2 === 0 ? "" : "bg-surface/20"} px-1 ${textColorPicker(message.type)}`}
        >
          {message.type === "userMessage" && (
            <span className="text-black">
              {usernameShortener(message.author)}:
            </span>
          )}{" "}
          {message.msg}
        </p>
      ))}
    </div>
  );
}

function ChatInput() {
  const { send } = useWS();
  // const { setMessages } = useChat();
  const { roomCode } = useRoom();
  const { username } = useUsername();
  const { playerId } = usePlayers();
  const [inputVal, setInputVal] = useState("");
  const inputValLength = inputVal.length;

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    // Set max input character count to 100
    if (value.length <= 100) {
      setInputVal(value);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && inputVal !== "") {
      // Construct and update the messages state variable accordingly
      const message = {
        type: "userMessage",
        msg: inputVal,
      } as const;

      // Clear the inputVal
      setInputVal("");

      // Then broadcast to all users
      send({
        type: "chat",
        body: {
          type: "userMessage",
          username,
          playerId,
          roomId: roomCode,
          message: message.msg,
        },
      });
    }
  };

  return (
    <div className="bg-surface-2 relative [grid-area:chatInput] chat-input pl-1 pr-5">
      <input
        enterKeyHint="send"
        value={inputVal}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        className="w-full text-center p-1.5 outline-0 placeholder:text-surface/50 text-text-secondary"
        placeholder="Type your message here..."
      />

      <span
        className={`absolute right-2 top-1/2 -translate-y-1/2 ${inputValLength ? "visible" : "invisible"}`}
      >
        {inputValLength}
      </span>
    </div>
  );
}
