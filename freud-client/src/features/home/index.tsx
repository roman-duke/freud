import AvatarPicker from "./components/avatar-picker";
import { images as sprites, USERNAMES } from "@/lib";
import { useWS } from "@/app/context/socket-context";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePlayers } from "@/app/context/player-context";
import { usePesudoRoute } from "@/app/context/pseudo-route-context";
import { getRandomUsername, uuid as uuidv4 } from "@/utils";
import EnteringRoom from "./components/loading-state";
import { useMusicTheme } from "@/app/context/home-theme";
import { unlock } from "./hooks/sound-effects";
import { useJoinRoom } from "@/hooks/join-room";
import { useRoom } from "@/app/context/room-context";
import {
  InvalidRoomCodeModal,
  NotificationModal,
} from "@/components/ui/notification-modal";

export default function Home() {
  const { resumeAudioLoop } = useMusicTheme();

  useEffect(() => {
    // Unlock and start the background music loop on user click
    document.addEventListener("click", resumeAudioLoop);

    // Also, unlock all the sound effects on click
    document.addEventListener("click", unlock);

    return () => {
      document.removeEventListener("click", unlock);
      document.removeEventListener("click", resumeAudioLoop);
    };
  }, []);

  return <Menu />;
}

function Menu() {
  const { roomCode } = useRoom();
  const { setShouldConnect } = useWS();
  const { setRoute } = usePesudoRoute();
  const usernameInputRef = useRef<HTMLInputElement>(null);
  const { myself, setMyself } = usePlayers();
  const { setEnabled, invalidCode, setInvalidCode, joinRejected, setJoinRejected } = useJoinRoom();

  const retrieveAvatarId = useCallback(() => {
    const avatarIdString = localStorage.getItem(
      import.meta.env.VITE_FREUD_AVATAR_KEY,
    );
    if (avatarIdString !== null) {
      const avatarId = JSON.parse(avatarIdString);
      return avatarId as number;
    }

    return Math.floor(Math.random() * sprites.length);
  }, []);
  const [creatingOrJoiningRoom, setCreatingOrJoiningRoom] = useState(false);
  const [avatarIdx, setAvatarIdx] = useState(retrieveAvatarId);

  const handleRoomJoin = (role: "host" | "player") => {
    // Trigger the connection to the web socket only if role is host
    if (role === "host") {
      setEnabled(true);
      setShouldConnect(true);
    } else {
      // Only automatically "joinRoom" if the url contains a room code in it
      if (roomCode) {
        setEnabled(true);
        setShouldConnect(true);
      } else {
        setRoute("joinRoom");
      }
    }
    setShouldConnect(true);

    // Update the flag for the loading state
    setCreatingOrJoiningRoom(true);

    const id = uuidv4();
    let username = usernameInputRef.current?.value;
    if (!username) {
      username = getRandomUsername(USERNAMES);
    }
    // Write this value to localStorage
    localStorage.setItem(import.meta.env.VITE_FREUD_USERNAME_KEY, username);

    const myself = { id, username, avatarId: avatarIdx, role };
    setMyself(myself);
  };

  return (
    <div className="pixelated-border font-vt p-4 space-y-6 w-[80%] max-w-100">
      <div className="flex justify-between gap-1.5 mt-1">
        {/* <input className="px-2 border-accent border-2 light-pixel-border bg-white outline-0 text-base xl:text-xl flex-1 text-black" /> */}
        <input
          type="text"
          maxLength={21}
          autoComplete="off"
          spellCheck={false}
          ref={usernameInputRef}
          placeholder="Enter your username..."
          defaultValue={
            localStorage.getItem(import.meta.env.VITE_FREUD_USERNAME_KEY) ?? ""
          }
          className="px-2 py-1 light-pixel-border bg-white outline-0 text-base xl:text-xl flex-1 text-black"
        />
      </div>

      <AvatarPicker currAvatarIdx={avatarIdx} setCurrAvatarIdx={setAvatarIdx} />

      <div className="flex flex-col text-xl gap-y-5 mb-1">
        <button
          onClick={() => handleRoomJoin("player")}
          className="cursor-pointer bg-accent hover:bg-accent/80 font-semibold pixelated-border"
        >
          Play!
        </button>

        <button
          onClick={() => handleRoomJoin("host")}
          className="cursor-pointer bg-surface hover:bg-surface/80 brightness-150 pixelated-border"
        >
          Create Private Room
        </button>
      </div>

      {creatingOrJoiningRoom && (
        <EnteringRoom role={myself?.role === "host" ? "host" : "player"} />
      )}

      {invalidCode && (
        <InvalidRoomCodeModal
          handleModalVisibility={(visible) => {
            setInvalidCode(visible);
            setCreatingOrJoiningRoom(false);
          }}
        />
      )}

      {joinRejected && (
        <NotificationModal
          title="Room Full!"
          message="Sorry, that room is currently maxed out :("
          handleModalVisibility={(visible) => {
            setJoinRejected(visible);
            setCreatingOrJoiningRoom(false);
          }}
        />
      )}
    </div>
  );
}

// function Instructions() {
//   return (
//     <div>

//     </div>
//   )
// }
