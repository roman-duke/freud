import AvatarPicker from "./components/avatar-picker";
import { images as sprites } from "../../lib";
import { useWS } from "../../app/context/socket-context";
import { useEffect, useRef } from "react";
import { usePlayerRole } from "../../app/context/player-context";
import { usePesudoRoute } from "../../app/context/pseudo-route-context";
import { uuid as uuidv4 } from "../../utils";
import { useChat } from "../../app/context/chat-context";
import type { AppMessageRes } from "../../types/game-actions";
import { useRoomCode } from "../../app/context/room-code-context";

export default function Home() {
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
      <header className="space-y-6 mt-26 mb-10">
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
  const { setRoute } = usePesudoRoute();
  const { roomCode, setRoomCode } = useRoomCode();
  const { playerRole, setPlayerRole } = usePlayerRole();
  const { status, send, subscribe, setShouldConnect } = useWS();
  const playerIdRef = useRef<string>(uuidv4());

  const handleRoomJoin = (role: "host" | "player") => {
    // Trigger the connection to the web socket
    setShouldConnect(true);

    if (role === "player") {
      setPlayerRole("player");
    } else {
      setPlayerRole("host");
    }
  };

  useEffect(() => {
    if (status !== "connected") return;

    // Decide what action to perform depending on the playerRole
    if (playerRole === "player") {
      if (!roomCode) {
        return;
      }
      send({
        type: "game",
        body: {
          type: "joinRoom",
          payload: {
            username: "Mikasa Ackerman",
            role: "player",
            roomId: roomCode,
            id: playerIdRef.current,
          },
        },
      });
    } else {
      send({
        type: "game",
        body: {
          type: "createRoom",
          payload: {
            username: "Eren Jaeger",
            role: "host",
            id: playerIdRef.current,
          },
        },
      });
    }
  }, [status, playerRole]);

  useEffect(() => {
    return subscribe((data: AppMessageRes) => {
      if (data.type === "chatMessage") {
        setMessages((prev) => [...prev, data.payload]);
      }

      if (data.type === "roomCode") {
        setRoomCode(data.payload.roomCode);
        
      }

      if (data.type === "login") {
        // Update the pseudo route once the login message
        // comes from the server
        setRoute("gameRoom");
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
          placeholder="Enter your username..."
          className="px-2 py-1 light-pixel-border bg-white outline-0 text-base xl:text-xl flex-1 text-black"
        />
      </div>

      <AvatarPicker />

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
    </div>
  );
}

// function Instructions() {
//   return (
//     <div>

//     </div>
//   )
// }
