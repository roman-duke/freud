import { ChatMessage, GameSocket } from "../schemas/socket";
import { chatService } from "../services/chat";
import { socketMap } from "./socket-map";

function handleChatAction(data: ChatMessage) {
  // const { roomId, type } = data;

  const { playerIds, message } = chatService.postMessage(data);

  // Now broadcast the message to all players in the room
  playerIds.forEach((id) => {
    const socket = socketMap.get(id);
    if (!socket) return;

    socket.send(JSON.stringify({ type: "chatMessage", payload: message }));
  });
}

export { handleChatAction };
