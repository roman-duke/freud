import z from "zod";
import { clamp } from "@/utils";
import Next from "@/assets/icons/next.png";
import Link from "@/assets/icons/link.png";
import { useState, useEffect } from "react";
import { multiPlayerReminderBank } from "@/lib";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { useChat } from "@/app/context/chat-context";
import DeleteIcon from "@/assets/icons/delete.svg?react";
import { useMusicTheme } from "@/app/context/home-theme";
import { usePlayers } from "@/app/context/player-context";
import { type PartialPictonaryConfig, pictionaryConfigSchema } from "@/features/game-room/lib/schema";

export function PictionarySetup() {
  const { send, subscribe } = useWS();
  const { roomCode, setRoomState } = useRoom();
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
    <div className="game-setup flex flex-col min-h-0 md:space-y-3">
      <div className="pt-4 p-3 pb-0">
        <button
          onClick={() => setRoomState("setup")}
          className="mb-1.5 flex items-center gap-x-1 cursor-pointer text-text-secondary"
        >
          <img src={Next} className="size-4 rotate-180" />
          Back
        </button>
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
