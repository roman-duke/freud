import { WebSocketServer } from "ws";
import { GameMessage, GameSocket } from "../schemas/socket";
import { gameService } from "../services/game";
import { socketMap } from "./socket-map";
// import { chatService } from "../services/chat";

function handleGameAction(
  data: GameMessage,
  socket: GameSocket,
  // wss: WebSocketServer,
) {
  const { type, payload: player } = data;

  switch (type) {
    case "createRoom": {
      const creationMessage = gameService.createGameRoom(player);

      console.log(creationMessage);

      // Update the socket map to link the socket instance to the player Id
      if (!socketMap.has(player.id)) {
        socket["playerId"] = player.id;
        socketMap.set(player.id, socket);
      }

      // Now broadcast this message back to the room owner
      socket.send(
        JSON.stringify({ type: "chatMessage", payload: creationMessage }),
      );
      return;
    }

    case "joinRoom": {
      const { playerIds, message } = gameService.joinGameRoom(player);

      // Now broadcast the message to all players in the room
      playerIds.forEach((id) => {
        const socket = socketMap.get(id);
        if (!socket) return;

        socket.send(JSON.stringify({ type: "chatMessage", payload: message }));
      });

      return;
    }

    case "leaveRoom": {
      const playerId = socket.playerId;
      if (!playerId) return;

      // Delete the relevant key from the socket map
      if (socketMap.has(playerId)) {
        socketMap.delete(playerId);
      }

      const roomLeaveRes = gameService.removeRoomPlayer({ playerId });

      if (!roomLeaveRes) return;

      roomLeaveRes.playerIds.forEach((id) => {
        const socket = socketMap.get(id);
        if (!socket) return;

        socket.send(
          JSON.stringify({
            type: "chatMessage",
            payload: roomLeaveRes.message,
          }),
        );
      });
    }

    case "createQuiz":
      return;

    case "submitAnswer":
      return;

    default:
      socket.send(
        JSON.stringify({ type: "error", payload: "Unknown event type" }),
      );
  }
}

export { handleGameAction };

// Core "routes" include the following
// "createRoom"
// "joinRoom"
// "createQuiz"
// "submitAnswer"
