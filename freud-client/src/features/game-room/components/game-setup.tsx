import { clamp } from "@/utils";
import Link from "@/assets/icons/link.png";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { useChat } from "@/app/context/chat-context";
import { usePlayers } from "@/app/context/player-context";
import { play } from "@/features/home/hooks/sound-effects";
import { useState, useEffect, type ChangeEvent, type SetStateAction, type Dispatch } from "react";

export function GameSetup() {
  const { copyRoomLink } = useChat();
  const { playerRole } = usePlayers();
  const { send, subscribe } = useWS();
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
