import { WebSocket, WebSocketServer } from "ws";
import { GameMessage } from "../schemas/socket";
import { gameService } from "../services/game";

function handleGameMessage(
  data: GameMessage,
  socket: WebSocket,
  wss: WebSocketServer,
) {
  const { type, payload: player } = data;

  switch (type) {
    case "createRoom":
      gameService.createGameRoom(player);
      return;

    case "joinRoom":
      gameService.joinGameRoom(player);
      return;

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
