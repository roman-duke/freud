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
  const { type, payload } = data;

  switch (type) {
    case "createRoom": {
      const creationMessage = gameService.createGameRoom(payload);
      if (!creationMessage) return;

      // Update the socket map to link the socket instance to the player Id
      if (!socketMap.has(payload.id)) {
        socket["playerId"] = payload.id;
        socketMap.set(payload.id, socket);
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
      const res = gameService.joinGameRoom(payload);
      const roomDetails = gameService.getRoomDetails(payload.roomId);

      if (res.message.type === "joinRejected") {
        socket.send(
          JSON.stringify({
            type: "joinRejected",
            payload: {
              message: res.message.reason,
            },
          }),
        );

        return;
      }

      // Update the socket map
      if (!socketMap.has(payload.id)) {
        socket["playerId"] = payload.id;
        socketMap.set(payload.id, socket);
      }

      // Now broadcast the message to all players in the room, except the player
      // who just joined
      res.playerIds.forEach((id) => {
        const socket = socketMap.get(id);
        if (!socket || id === payload.id) return;

        socket.send(
          JSON.stringify({
            type: "playerJoin",
            payload: {
              id: payload.id,
              avatarId: payload.avatarId,
              username: payload.username,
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
            roomCode: payload.roomId,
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
              id: payload.playerId,
            },
          }),
        );
      });

      return;
    }

    case "updateMaxPlayers": {
      gameService.updateMaxPlayers(payload.roomId, payload.maxPlayers);
      return;
    }

    case "createQuiz": {
      gameService.createQuiz(payload.roomId, payload.questions);
      return;
    }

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
