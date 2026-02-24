import { WebSocket, WebSocketServer } from "ws";
import { GameMessage } from "../schemas/socket";
// import { players } from "../state";
import { randomUUID as uuidv4 } from "crypto";

function handleGameMessage(
  data: GameMessage,
  socket: WebSocket,
  wss: WebSocketServer,
) {
  const { type, payload } = data;

  switch (type) {
    case "createRoom":
      return;
    case "joinRoom":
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


function addUser(username: string, role: string) {
  // First generate the user's unique id
  const userId = uuidv4();

  // Now push the user to their respective room
  // users.push()
}



// Core "routes" include the following
// "createRoom"
// "joinRoom"
// "createQuiz"
// "submitAnswer"
