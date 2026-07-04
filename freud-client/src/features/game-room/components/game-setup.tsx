import { useEffect, useState } from "react";
import Link from "@/assets/icons/link.png";
import Next from "@/assets/icons/next.png";
import Dice from "@/assets/icons/fair-die.png";
import Pencil from "@/assets/icons/pencil-tool.png";
import {
  useRoom,
  type CategoryType,
  type FormatType,
  type GameModeType,
} from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { useChat } from "@/app/context/chat-context";
import { usePlayers } from "@/app/context/player-context";
import { play } from "@/features/home/hooks/sound-effects";
import { useMusicTheme } from "@/app/context/home-theme";

type SetupStep = "mode" | "category" | "format";

export function GameSetup() {
  const { copyRoomLink } = useChat();
  const { myself } = usePlayers();
  const { send, subscribe } = useWS();
  const { pauseAudio } = useMusicTheme();
  const {
    gameMode,
    setGameMode,
    gameCategory,
    setGameCategory,
    gameFormat,
    setGameFormat,
    setRoomState,
    roomCode,
    setRound,
  } = useRoom();
  const [setupStep, setSetupStep] = useState<SetupStep>("mode");
  const myRole = myself?.role;

  const advanceToConfig = (
    m: GameModeType,
    c: CategoryType | null,
    f: FormatType | null,
  ) => {
    if (!gameMode) return;

    setRoomState("config");
    send({
      type: "game",
      body: {
        type: "setGameMode",
        payload: {
          roomId: roomCode,
          gameMode: m,
          gameFormat: c === "personal" ? null : f,
          gameCategory: c,
        },
      },
    });
  };

  const gameModes = [
    {
      value: "trivia",
      label: "Trivia",
      description: "Answer questions, flex your knowledge",
      categories: [
        {
          value: "personal",
          label: "Personal",
          description: "Host writes questions about themselves",
        },
        {
          value: "general",
          label: "General",
          description:
            "Auto-generated questions for everyone in regular trivia fashion",
          formats: [
            {
              value: "individual",
              label: "Individual",
              description: "Everyone answers, top scorer wins",
            },
            {
              value: "team",
              label: "Team",
              description:
                "Teams collaborate per question, optionally including freud assistance",
            },
          ],
        },
      ],
    },
    {
      value: "pictionary",
      label: "Draw & Guess",
      description: "Draw or reveal, let others guess",
      categories: [
        {
          value: "personal",
          label: "Personal",
          description: "Host draws objects they own, players guess",
        },
        {
          value: "general",
          label: "General",
          description: 'Classic draw and guess, with multiple "draw" options',
          formats: [
            {
              value: "individual",
              label: "Individual",
              description: "Everyone takes turns drawing",
            },
            {
              value: "team",
              label: "Team",
              description: "Each team has a drawer and guesser",
            },
          ],
        },
      ],
    },
  ] as const;

  const categories = gameModes.find(
    (val) => val.value === gameMode,
  )?.categories;

  const selectedCategory = categories?.find(
    (val) => val.value === gameCategory,
  );
  const formats =
    selectedCategory?.value === "general" ? selectedCategory.formats : null;

  const getListStyle = (isSelected: boolean) => {
    if (isSelected) return "border-accent shadow-[4px_4px_0px_#FF6B35]";
    return "shadow-[4px_4px_0px_black]";
  };

  const gameModeLabels = {
    trivia: "Trivia",
    pictionary: "Draw & Guess",
  } as const;

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roundIntro") {
        setRound(data.payload.round + 1);
        pauseAudio();
        // Route the user to the active gameplay once the room state changes
        if (myRole === "player") {
          setRoomState("active");
        }
      }
    });
  }, [subscribe]);

  return (
    <div className="flex-1 flex flex-col">
      {myRole === "host" ? (
        <>
          <div className="pt-2 pb-8 px-4 flex-1">
            <div className="flex items-center justify-between">
              {setupStep !== "mode" ? (
                <button
                  onClick={() => {
                    if (setupStep === "category") {
                      setSetupStep("mode");
                    } else if (setupStep === "format") {
                      setSetupStep("category");
                    }
                  }}
                  className="flex items-center gap-x-1 cursor-pointer text-text-secondary"
                >
                  <img src={Next} className="size-4 rotate-180" />
                  Back
                </button>
              ) : (
                <div />
              )}

              <div
                // onClick={copyRoomLink}
                className="flex items-center gap-x-1 cursor-pointer text-text-secondary"
              >
                <span className="text-sm text-black">Room Code:</span>
                <span className="text-sm font-bold">{roomCode}</span>
                {/* <img src={Link} className="size-4 link-filter" /> */}
              </div>
            </div>

            <div className="text-center my-3">
              <h1 className="text-2xl">Select Game Mode</h1>
              <p className="text-text-secondary">
                {setupStep === "mode" && "What are we playing?"}
                {setupStep === "category" && "Choose a category"}
                {setupStep === "format" && "Pick a format"}
              </p>
              <SetupStepDots
                currentStep={setupStep}
                hasFormatStep={gameCategory === "general"}
              />
            </div>

            <ul className="grid auto-rows-[1fr] gap-y-4">
              {setupStep === "mode" &&
                gameModes.map((mode, idx) => (
                  <li
                    key={idx}
                    className={`text-lg border p-1.5 px-3 flex items-center ${getListStyle(gameMode === mode.value)}`}
                  >
                    <div
                      onClick={() => {
                        setGameMode(mode.value);
                        setSetupStep("category");
                        play("optionClick");
                      }}
                      className={`flex items-center gap-x-2.5 cursor-pointer w-full ${gameMode === mode.value ? "text-accent" : ""}`}
                    >
                      <img
                        src={mode.value === "trivia" ? Dice : Pencil}
                        className="size-6 animate-jitter"
                      />

                      <div className="flex flex-col leading-tight flex-1">
                        <span>{mode.label}</span>
                        <span
                          className={`text-[16px] md:text-base ${gameMode === mode.value ? "text-accent" : "text-text-secondary"}`}
                        >
                          {mode.description}
                        </span>
                      </div>

                      <img
                        src={Next}
                        className={`size-5 ${gameMode === mode.value ? "arrow-filter" : ""}`}
                      />
                    </div>
                  </li>
                ))}

              {setupStep === "category" &&
                categories?.map((cat, idx) => (
                  <li
                    key={idx}
                    className={`text-lg border p-1.5 px-3 flex items-center ${getListStyle(gameCategory === cat.value)}`}
                  >
                    <div
                      onClick={() => {
                        play("optionClick");
                        setGameCategory(cat.value);
                        if (cat.value === "general") {
                          setSetupStep("format");
                          return;
                        }
                        advanceToConfig(gameMode!, cat.value, null);
                      }}
                      className={`flex items-center gap-x-2.5 cursor-pointer w-full ${gameCategory === cat.value ? "text-accent" : ""}`}
                    >
                      <div className="flex flex-col leading-tight flex-1">
                        <span>{cat.label}</span>
                        <span
                          className={`text-[16px] ${gameCategory === cat.value ? "text-accent" : "text-text-secondary"}`}
                        >
                          {cat.description}
                        </span>
                      </div>

                      <img
                        src={Next}
                        className={`size-5 ${gameCategory === cat.value ? "arrow-filter" : ""}`}
                      />
                    </div>
                  </li>
                ))}

              {setupStep === "format" &&
                formats?.map((fmt, idx) => {
                  const isDisabled = fmt.value === "team";
                  return (
                    <li
                      key={idx}
                      className={`text-lg border p-1.5 px-3 flex items-center ${isDisabled ? "opacity-40" : getListStyle(gameFormat === fmt.value)}`}
                    >
                      <div
                        onClick={() => {
                          if (isDisabled) return;
                          setGameFormat(fmt.value);
                          play("optionClick");
                          advanceToConfig(gameMode!, gameCategory, fmt.value);
                        }}
                        className={`flex items-center gap-x-2.5 w-full ${isDisabled ? "cursor-not-allowed" : "cursor-pointer"} ${gameFormat === fmt.value ? "text-accent" : ""}`}
                      >
                        <div className="flex flex-col leading-tight flex-1">
                          <span>
                            {fmt.label}
                            {isDisabled && (
                              <span className="text-sm text-text-secondary ml-2">
                                (coming soon)
                              </span>
                            )}
                          </span>
                          <span
                            className={`text-[16px] ${gameFormat === fmt.value ? "text-accent" : "text-text-secondary"}`}
                          >
                            {fmt.description}
                          </span>
                        </div>

                        <img
                          src={Next}
                          className={`size-5 ${gameFormat === fmt.value ? "arrow-filter" : ""}`}
                        />
                      </div>
                    </li>
                  );
                })}
            </ul>
          </div>

          <div className="flex">
            {/* <button
              disabled={setupStep !== "config"}
              onClick={advanceToConfig}
              className={`py-1 px-3 basis-1/2 surface-pixel-border bg-accent ${setupStep !== "config" ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
            >
              Start Game
            </button> */}

            <button
              onClick={copyRoomLink}
              className="flex items-center justify-center gap-1 bg-surface text-surface-2 py-1 px-3 basis-full surface-pixel-border cursor-pointer"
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
        className={`${myRole === "player" ? "absolute z-10 bg-black inset-0 opacity-20" : ""}`}
      />
    </div>
  );
}

function SetupStepDots({
  currentStep,
  hasFormatStep,
}: {
  currentStep: SetupStep;
  hasFormatStep: boolean;
}) {
  const steps: SetupStep[] = hasFormatStep
    ? ["mode", "category", "format"]
    : ["mode", "category"];

  const currentIdx = steps.indexOf(currentStep);

  return (
    <div className="flex justify-center gap-x-2 mt-2">
      {steps.map((_, idx) => (
        <div
          key={idx}
          className={`size-2 rounded-full ${idx <= currentIdx ? "bg-accent" : "bg-text-secondary/40"}`}
        />
      ))}
    </div>
  );
}
