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
      if (!creationMessage) return;

      // Update the socket map to link the socket instance to the player Id
      if (!socketMap.has(player.id)) {
        socket["playerId"] = player.id;
        socketMap.set(player.id, socket);
      }

      // TODO: Why send two messages (login first, before the details about room members)
      // when only one can be send and everything would be batched together
      socket.send(
        JSON.stringify({
          type: "login",
          payload: {
            roomCode: creationMessage.roomCode,
          },
        }),
      );

      socket.send(
        JSON.stringify({
          type: "roomJoin",
          payload: {
            ...creationMessage,
          },
        }),
      );

      return;
    }

    case "joinRoom": {
      const { playerIds } = gameService.joinGameRoom(player);
      const roomDetails = gameService.getRoomDetails(player.roomId);

      // Update the socket map
      if (!socketMap.has(player.id)) {
        socket["playerId"] = player.id;
        socketMap.set(player.id, socket);
      }

      // Now broadcast the message to all players in the room, except the player
      // who just joined
      playerIds.forEach((id) => {
        const socket = socketMap.get(id);
        if (!socket || id === player.id) return;

        socket.send(
          JSON.stringify({
            type: "playerJoin",
            payload: {
              id: player.id,
              avatarId: player.avatarId,
              username: player.username,
            },
          }),
        );
      });

      // Send a login message back to the client and the full room details
      if (!roomDetails) return;

      socket.send(
        JSON.stringify({
          type: "login",
          payload: {
            roomCode: player.roomId,
          },
        }),
      );

      socket.send(
        JSON.stringify({
          type: "roomJoin",
          payload: {
            ...roomDetails,
          },
        }),
      );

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
            type: "playerLeave",
            payload: {
              id: player.playerId,
            },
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
