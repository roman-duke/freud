import { useChat } from "@/app/context/chat-context";
import { usePlayers } from "@/app/context/player-context";
import { usePesudoRoute } from "@/app/context/pseudo-route-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import type { AppMessageRes } from "@/types/game-actions";
import { usernameShortener } from "@/utils";
import { play } from "@/features/home/hooks/sound-effects";
import { useEffect, useState } from "react";

function useJoinRoom() {
  const { setMessages } = useChat();
  const { setRoute } = usePesudoRoute();
  const { status, send, subscribe } = useWS();
  const [enabled, setEnabled] = useState(false);
  const [invalidCode, setInvalidCode] = useState(false);
  const [joinRejected, setJoinRejected] = useState(false);
  const { myself, setRoomPlayers, setHostId } = usePlayers();
  const {
    roomCode,
    setRound,
    setRoomCode,
    setGameMode,
    setRoomState,
    setGameFormat,
    setGameCategory,
  } = useRoom();

  const createOrJoinGame = () => {
    if (!enabled) return;
    if (!myself) return;

    // Decide what action to perform depending on the playerRole
    if (myself.role === "player") {
      send({
        type: "game",
        body: {
          type: "joinRoom",
          payload: {
            roomId: roomCode,
            ...myself,
            // the "Myself" is not a discriminated union, so ts can't narrow
            role: myself.role,
          },
        },
      });
    } else {
      send({
        type: "game",
        body: {
          type: "createRoom",
          payload: {
            ...myself,
            role: myself.role,
          },
        },
      });
    }
  };

  useEffect(() => {
    if (status !== "connected") return;

    createOrJoinGame();
  }, [status, enabled, myself]);

  useEffect(() => {
    return subscribe((data: AppMessageRes) => {
      if (data.type === "login") {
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
        setGameCategory(data.payload.gameCategory);
        setGameFormat(data.payload.gameFormat);

        // Update the current round
        setRound(data.payload.round + 1);

        setRoomState(() => {
          if (data.payload.status === "idle") {
            return "setup";
          }

          return data.payload.status;
        });
      } else if (data.type === "invalidCode") {
        setInvalidCode(true);
        setEnabled(false);
        play("warning");

        // Clear the stale room code from the URL without a refresh
        window.history.replaceState({}, "", window.location.pathname);
        setRoomCode("");
      } else if (data.type === "joinRejected") {
        setJoinRejected(true);
        setEnabled(false);
      }
    });
  }, [subscribe]);

  return {
    setEnabled,
    invalidCode,
    setInvalidCode,
    joinRejected,
    setJoinRejected,
  };
}

export { useJoinRoom };
