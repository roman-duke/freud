import type { ReactNode, SubmitEvent } from "react";
import { extractGameCode } from "@/utils";

// Modals
function ModalWrapper({ children, onClose }: { children: ReactNode, onClose: () => void }) {
  return (
    <div
      className="fixed bg-background/50 inset-0 flex justify-center items-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="pixelated-border font-vt p-4 space-y-6 w-[80%] max-w-125 bg-white/70 text-surface font-bold text-center"
      >
        {children}
      </div>
    </div>
  );
}

function NotificationModal({
  title,
  message,
  handleModalVisibility,
}: {
  title: string;
  message: string;
  handleModalVisibility: (arg: boolean) => void;
}) {
  return (
    <ModalWrapper onClose={() => handleModalVisibility(false)}>
      <h1 className="text-3xl mt-1">{title}</h1>
      <p className="text-lg leading-tight">{message}</p>
      <button
        onClick={() => handleModalVisibility(false)}
        className="text-lg bg-surface text-surface-2 px-4 py-1.5"
      >
        Okay!
      </button>
    </ModalWrapper>
  );
}

function InvalidRoomCodeModal({
  joinRoom,
  handleModalVisibility,
  handleJoiningRoomStatus,
}: {
  handleModalVisibility: (arg: boolean) => void;
  handleJoiningRoomStatus: (arg: boolean) => void;
  joinRoom: (role: "player", roomId: string) => void;
}) {
  const handleFormSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const data = new FormData(e.currentTarget);
    const roomCode = data.get("code") as string;

    // Extract the game code from the link or regular string
    const parsedRoomCode = extractGameCode(roomCode).trim();

    // Now make the request to join a room again
    joinRoom("player", parsedRoomCode);

    // Hide the modal
    handleModalVisibility(false);

    // Update the joining room status, used to show the loading state
    handleJoiningRoomStatus(true);
  };

  return (
    <ModalWrapper onClose={() => handleModalVisibility(false)}>
      <h1 className="text-3xl mt-1">Invalid Room Code!</h1>
      <p className="text-lg leading-tight">
        Room not found. Paste a new room code or link below
      </p>

      <form className="flex gap-x-1.5" onSubmit={handleFormSubmit}>
        <input
          name="code"
          autoFocus
          autoComplete="off"
          className="flex-1 text-lg dark-pixel-border px-2 outline-0"
          placeholder="Paste link or code"
        />

        <button className="text-lg px-3 py-0.5 bg-accent text-surface-2">
          Join!
        </button>
      </form>

      <button
        onClick={() => handleModalVisibility(false)}
        className="text-2xl bg-surface text-surface-2 px-4 py-0.5"
      >
        Back
      </button>
    </ModalWrapper>
  );
}

export { NotificationModal, InvalidRoomCodeModal };
