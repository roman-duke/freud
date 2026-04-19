import AvatarPicker from "./components/avatar-picker";
import { images as sprites, USERNAMES } from "../../lib";
import { useWS } from "../../app/context/socket-context";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePlayers } from "../../app/context/player-context";
import { usePesudoRoute } from "../../app/context/pseudo-route-context";
import {
  getRandomUsername,
  usernameShortener,
  uuid as uuidv4,
} from "../../utils";
import { useChat } from "../../app/context/chat-context";
import type { AppMessageRes } from "../../types/game-actions";
import { useRoom } from "../../app/context/room-context";
import { useUsername } from "../../app/context/username-context";
import {
  InvalidRoomCodeModal,
  NotificationModal,
} from "../../components/ui/notification-modal";
import EnteringRoom from "./components/loading-state";
import { useMusicTheme } from "../../app/context/home-theme";
import { play, unlock } from "./hooks/sound-effects";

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

  const randomSprites = Array(6)
    .fill(0)
    .reduce((acc: string[]) => {
      let imageUrl: string;
      do {
        imageUrl = sprites[Math.floor(Math.random() * 48)];
      } while (acc.includes(imageUrl));

      acc.push(imageUrl);
      return acc;
    }, []);

  return (
    <div className="flex flex-col w-full h-full items-center text-text-primary text-4xl font-ps2p space-y-6">
      <header className="space-y-6 mt-20 mb-10">
        <h1 className="text-center animate-jitter">Freud</h1>

        <div className="flex items-center gap-3.5">
          {/* TODO: Update this so that the sprites don't have a uniform jitter */}
          {randomSprites.map((imageUrl, idx) => (
            <img
              key={idx}
              src={imageUrl}
              className="animate-jitter size-10 md:size-12"
            />
          ))}
        </div>
      </header>

      <Menu />
    </div>
  );
}

function Menu() {
  const { setMessages } = useChat();
  const { setUsername } = useUsername();
  const { setRoute } = usePesudoRoute();
  const { roomCode, setRoomCode, setGameMode, setRoomState } = useRoom();
  const usernameInputRef = useRef<HTMLInputElement>(null);
  const { status, send, subscribe, setShouldConnect } = useWS();
  // Confirm if this playerId bit is meant to be stored in context or just a local state
  // Given that it is used only once.
  const {
    playerRole,
    setPlayerRole,
    playerId,
    setPlayerId,
    setHostId,
    setRoomPlayers,
  } = usePlayers();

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
  const [avatarIdx, setAvatarIdx] = useState(retrieveAvatarId);
  const [showInvalidCodeModal, setShowInvalidCodeModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [creatingOrJoiningRoom, setCreatingOrJoiningRoom] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState({
    title: "",
    message: "",
  });

  const handleRoomJoin = (role: "host" | "player") => {
    // Trigger the connection to the web socket
    setShouldConnect(true);

    // Update the flag for the loading state
    setCreatingOrJoiningRoom(true);

    setPlayerId(() => uuidv4());

    if (role === "player") {
      setPlayerRole("player");
    } else {
      setPlayerRole("host");
    }
  };

  const createOrJoinGame = useCallback(
    (role: "host" | "player", roomId: string) => {
      let username = usernameInputRef.current?.value;
      if (!username) {
        username = getRandomUsername(USERNAMES);
      }

      // Write this value to localStorage
      localStorage.setItem(import.meta.env.VITE_FREUD_USERNAME_KEY, username);
      setUsername(username);

      // Decide what action to perform depending on the playerRole
      if (role === "player") {
        send({
          type: "game",
          body: {
            type: "joinRoom",
            payload: {
              roomId,
              username,
              avatarId: avatarIdx,
              role: "player",
              id: playerId,
            },
          },
        });
      } else {
        send({
          type: "game",
          body: {
            type: "createRoom",
            payload: {
              username,
              avatarId: avatarIdx,
              role: "host",
              id: playerId,
            },
          },
        });
      }
    },
    [avatarIdx, roomCode, playerId],
  );

  useEffect(() => {
    if (status !== "connected") return;

    if (!playerRole) return;

    createOrJoinGame(playerRole, roomCode.trim());
  }, [status, playerRole, playerId]);

  useEffect(() => {
    return subscribe((data: AppMessageRes) => {
      if (data.type === "chatMessage") {
        setMessages((prev) => [...prev, data.payload]);
      } else if (data.type === "login") {
        setRoomCode(data.payload.roomCode);
      } else if (data.type === "roomJoin") {
        // Update the pseudo route once the roomJoin message comes from the server.
        // The reason this is being done is because a pseudo route update causes this
        // component to be unmounted and the game-room component to be mounted and if
        // the message that contains information about the roomDetails comes, then at
        // that moment, there would be no subscriber function to act on it and update
        // the ui to show the list of players in the room. This could be attributed to
        // bad design because I could just batch everything into the "login" message
        // but I shall hold back from doing that for now.
        const { payload } = data;
        setRoomPlayers(payload.users);

        // Declare the room owner from the host
        const roomOwner = payload.users.find(
          (user) => user.id === payload.host,
        );
        const ownerMsg = {
          type: "roomOwner",
          msg: `${usernameShortener(roomOwner?.username ?? "")} is now the room owner!`,
        } as const;

        // Update the hostId accordingly
        setHostId(roomOwner?.id ?? "");

        setMessages((prev) => [...prev, ownerMsg]);
        setRoute("gameRoom");

        // Update the gameMode and the roomState as received from the server
        setGameMode(data.payload.gameMode);

        setRoomState(() => {
          if (data.payload.status === "idle") {
            return "setup";
          }

          return data.payload.status;
        });
      } else if (data.type === "invalidCode") {
        setCreatingOrJoiningRoom(false);
        setShowInvalidCodeModal(true);
        play("warning");
      } else if (data.type === "joinRejected") {
        setCreatingOrJoiningRoom(false);
        setShowNotificationModal(true);

        setNotificationMessage({
          title: "Room Full!",
          message: "Sorry, that room is currently maxed out :(",
        });
      }
    });
  }, [subscribe]);

  return (
    <div className="pixelated-border font-vt p-4 space-y-6 w-[80%] max-w-120">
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

      {showInvalidCodeModal && (
        <InvalidRoomCodeModal
          joinRoom={createOrJoinGame}
          handleModalVisibility={setShowInvalidCodeModal}
          handleJoiningRoomStatus={setCreatingOrJoiningRoom}
        />
      )}

      {showNotificationModal && (
        <NotificationModal
          title={notificationMessage.title}
          message={notificationMessage.message}
          handleModalVisibility={setShowNotificationModal}
        />
      )}

      {creatingOrJoiningRoom && <EnteringRoom role={playerRole} />}
    </div>
  );
}

// function Instructions() {
//   return (
//     <div>

//     </div>
//   )
// }
