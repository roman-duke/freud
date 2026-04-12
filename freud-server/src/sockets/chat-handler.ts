import { ChatMessage, GameSocket } from "../schemas/socket";
import { chatService } from "../services/chat";
import { broadcastMessage } from "./game-handler";

function handleChatAction(data: ChatMessage) {
  const { message } = chatService.postMessage(data);

  //================ TODO: Sort out this code later =-=================//
  // Now broadcast the message to all players in the room
  broadcastMessage({
    type: "multiple",
    roomId: data.roomId,
    message: {
      type: "chatMessage",
      payload: {
        type: "userMessage",
        msg: message?.msg,
        author: message.author,
        // ...data,
      } as any,
    },
  });
  //===================================================================//
}

export { handleChatAction };
