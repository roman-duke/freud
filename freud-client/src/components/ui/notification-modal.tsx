import type { ReactNode } from "react";

// Modals
function ModalWrapper({ children, onClose }: { children: ReactNode, onClose: () => void }) {
  return (
    <div
      className="fixed bg-background/50 inset-0 flex justify-center items-center z-50"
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
  handleModalVisibility,
}: {
  handleModalVisibility: (arg: boolean) => void;
}) {
  return (
    <ModalWrapper onClose={() => handleModalVisibility(false)}>
      <h1 className="text-3xl mt-1">Invalid Room Code!</h1>
      <p className="text-lg leading-tight">
        That room doesn't exist. Try joining again with a valid code.
      </p>
      <button
        onClick={() => handleModalVisibility(false)}
        className="text-lg bg-surface text-surface-2 px-4 py-1.5"
      >
        Okay!
      </button>
    </ModalWrapper>
  );
}

function LeaveRoomModal({
  onConfirm,
  onClose,
}: {
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <ModalWrapper onClose={onClose}>
      <h1 className="text-3xl mt-1">Leave Room?</h1>
      <p className="text-lg leading-tight">
        Are you sure you want to leave? You may miss messages or game rounds.
      </p>
      <div className="flex justify-center gap-4">
        <button
          onClick={onClose}
          className="text-lg bg-surface text-surface-2 px-4 py-1.5 cursor-pointer"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="text-lg bg-red-500 text-white px-4 py-1.5 cursor-pointer"
        >
          Leave
        </button>
      </div>
    </ModalWrapper>
  );
}

export { NotificationModal, InvalidRoomCodeModal, LeaveRoomModal };
