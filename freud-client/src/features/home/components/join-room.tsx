import { useEffect, useState, type SubmitEvent } from "react";
import { extractGameCode } from "@/utils";
import { useNavigation } from "@/hooks/prev-route";
import { useJoinRoom } from "@/hooks/join-room";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import EnteringRoom from "./loading-state";
import { NotificationModal } from "@/components/ui/notification-modal";

export default function JoinRoom() {
  const { setRoomCode } = useRoom();
  const { goBack } = useNavigation();
  const { setEnabled, invalidCode, joinRejected, setJoinRejected } =
    useJoinRoom();
  const { setShouldConnect } = useWS();
  const [joiningRoom, setJoiningRoom] = useState(false);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const data = new FormData(e.currentTarget);
    const rawCode = (data.get("code") as string).trim().toLowerCase();

    const parsedCode = extractGameCode(rawCode);
    setEnabled(true);
    setJoiningRoom(true);
    setShouldConnect(true);
    setRoomCode(parsedCode);
  };

  useEffect(() => {
    if (!invalidCode) return;

    setJoiningRoom(false);
  }, [invalidCode]);

  return (
    <div className="pixelated-border font-vt p-6 space-y-5 text-center w-[80%] max-w-110">
      <p className="text-xl text-center text-surface-2/80">
        Enter a room code or paste an invite link
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <input
          name="code"
          autoFocus
          autoComplete="off"
          spellCheck={false}
          placeholder="Room code or link..."
          // onChange={() => error && setError(false)}
          className={`w-full text-lg text-center py-1.5 px-3 bg-white text-black outline-0 light-pixel-border tracking-widest ${invalidCode ? "border-2 border-failure" : ""}`}
        />

        {invalidCode && (
          <p className="text-center text-failure text-lg">
            Please enter a valid room code
          </p>
        )}

        <button
          type="submit"
          disabled={joiningRoom}
          className="w-full text-lg py-1.5 bg-accent pixelated-border cursor-pointer"
        >
          Join!
        </button>
      </form>

      <button
        onClick={() => goBack()}
        className="font-vt text-xl text-surface-2/80 cursor-pointer"
      >
        Back
      </button>

      {joiningRoom && <EnteringRoom role={"player"} />}

      {joinRejected && (
        <NotificationModal
          title="Room Full!"
          message="Sorry, that room is currently maxed out :("
          handleModalVisibility={(visible) => {
            setJoinRejected(visible);
            setJoiningRoom(false);
          }}
        />
      )}
    </div>
  );
}
