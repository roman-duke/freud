import { WebSocket, WebSocketServer } from "ws";
import { GameMessage } from "../schemas/socket";
import { gameService } from "../services/game";
import { chatService } from "../services/chat";

function handleGameMessage(
  data: GameMessage,
  socket: WebSocket,
  wss: WebSocketServer,
) {
  const { type, payload: player } = data;

  switch (type) {
    case "createRoom": {
      const roomId = gameService.createGameRoom(player);

      const newPlayer = gameService.joinGameRoom({
        roomId,
        ...player,
      });

      const newMessage = `${player.username} is now the room owner!`;
      chatService.postMessage({
        playerId: newPlayer.id,
        roomId,
        type: "room_owner",
        message: newMessage,
      });

      // Now broadcast this message back to the room owner
      socket.send(JSON.stringify({ type: "chatMessage", payload: newMessage }));
      return;
    }

    case "joinRoom": {
      const newPlayer = gameService.joinGameRoom(player);
      const newMessage = `${player.username} joined the room.`;

      chatService.postMessage({
        playerId: newPlayer.id,
        roomId: player.roomId,
        type: "join_room",
        message: newMessage,
      });

      // Now broadcast the message to all players in the room
      wss.clients.forEach((client) => {
        client.send(
          JSON.stringify({ type: "chatMessage", payload: newMessage }),
        );
      });
      return;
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

export { handleGameMessage };

// Core "routes" include the following
// "createRoom"
// "joinRoom"
// "createQuiz"
// "submitAnswer"
