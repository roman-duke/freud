import { useState, type ChangeEvent } from "react";
import { clamp } from "@/utils";
import { useWS } from "@/app/context/socket-context";
import { useRoom } from "@/app/context/room-context";
import { useChat } from "@/app/context/chat-context";
import Link from "@/assets/icons/link.png";

type SettingsView = "menu" | "room" | "personal";

export function SettingsModal({
  isHost,
  onClose,
}: {
  isHost: boolean;
  onClose: () => void;
}) {
  const [view, setView] = useState<SettingsView>(
    isHost ? "menu" : "personal",
  );

  return (
    <div
      className="fixed bg-background/50 inset-0 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div
        className="pixelated-border font-vt p-4 space-y-6 w-[80%] max-w-125 bg-white/70 text-surface font-bold text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {view === "menu" && (
          <SettingsMenu
            onSelectRoom={() => setView("room")}
            onSelectPersonal={() => setView("personal")}
            onClose={onClose}
          />
        )}

        {view === "room" && (
          <RoomSettings onBack={() => setView("menu")} />
        )}

        {view === "personal" && (
          <PersonalSettings
            // We could actually use a discriminated union here (which would be a much cleaner approach)
            // But this is still just as functionally equivalent
            onBack={isHost ? () => setView("menu") : undefined}
            onClose={onClose}
          />
        )}
      </div>
    </div>
  );
}

function SettingsMenu({
  onSelectRoom,
  onSelectPersonal,
  onClose,
}: {
  onSelectRoom: () => void;
  onSelectPersonal: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <h1 className="text-3xl mt-1">Settings</h1>

      <div className="flex flex-col gap-y-4 px-4">
        <button
          onClick={onSelectRoom}
          className="text-lg bg-surface text-surface-2 px-4 py-2 cursor-pointer shadow-[4px_4px_0px_black]"
        >
          Game Room
        </button>

        <button
          onClick={onSelectPersonal}
          className="text-lg bg-surface text-surface-2 px-4 py-2 cursor-pointer shadow-[4px_4px_0px_black]"
        >
          My Settings
        </button>
      </div>

      <button
        onClick={onClose}
        className="text-lg bg-surface text-surface-2 px-4 py-1.5 cursor-pointer"
      >
        Close
      </button>
    </>
  );
}

function RoomSettings({ onBack }: { onBack: () => void }) {
  const { send } = useWS();
  const { roomCode, maxPlayers, setMaxPlayers } = useRoom();
  const { copyRoomLink } = useChat();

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
    const parsedVal = parseInt(maxPlayers);
    if (isNaN(parsedVal)) return;
    const val = (parsedVal !== 2 ? parsedVal - 1 : parsedVal).toString();
    setMaxPlayers(val);
    triggerSocketSend(val);
  };

  const increaseMaxPlayers = () => {
    const parsedVal = parseInt(maxPlayers);
    if (isNaN(parsedVal)) return;
    const val = (parsedVal !== 20 ? parsedVal + 1 : parsedVal).toString();
    setMaxPlayers(val);
    triggerSocketSend(val);
  };

  const handleMaxPlayersInput = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);

    if (isNaN(value)) {
      setMaxPlayers("");
      return;
    }

    const val = value.toString();
    setMaxPlayers(val);
    triggerSocketSend(val);
  };

  const handleInputBlur = () => {
    const maxPlayersNum = Number(maxPlayers);

    if (maxPlayersNum >= 2 && maxPlayersNum <= 20) {
      return;
    }

    setMaxPlayers(clamp(maxPlayersNum, 2, 20).toString());
  };

  return (
    <>
      <h1 className="text-3xl mt-1">Game Room</h1>

      <div className="flex justify-between items-center px-4 py-2">
        <span className="text-lg">Max Players</span>

        <div className="flex items-center gap-x-1 text-lg">
          <div onClick={decreaseMaxPlayers} className="cursor-pointer">
            [ - ]
          </div>

          <input
            type="number"
            min={2}
            max={20}
            value={maxPlayers}
            onChange={handleMaxPlayersInput}
            onBlur={handleInputBlur}
            className="flex-1 outline-0 text-center px-8 text-surface-2 bg-surface border-dashed border border-surface-2"
          />

          <div onClick={increaseMaxPlayers} className="cursor-pointer">
            [ + ]
          </div>
        </div>
      </div>

      <button
        onClick={copyRoomLink}
        className="w-full flex items-center justify-center gap-1 text-lg bg-surface text-surface-2 px-4 py-1.5 cursor-pointer"
      >
        <img src={Link} className="h-6 rotate-30 p-1 link-filter" />
        Invite Players
      </button>

      <button
        onClick={onBack}
        className="text-lg bg-surface text-surface-2 px-4 py-1.5 cursor-pointer"
      >
        Back
      </button>
    </>
  );
}

function PersonalSettings({
  onBack,
  onClose,
}: {
  onBack?: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <h1 className="text-3xl mt-1">My Settings</h1>

      <div className="px-4 py-6 text-text-secondary">
        <p className="text-lg">Coming soon</p>
      </div>

      <button
        onClick={onBack ?? onClose}
        className="text-lg bg-surface text-surface-2 px-4 py-1.5 cursor-pointer"
      >
        {onBack ? "Back" : "Close"}
      </button>
    </>
  );
}
