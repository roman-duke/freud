import { ChatMessage } from "../../schemas/chat";
import { updateChat } from "../../state";

export const chatService = {
  postMessage: (payload: ChatMessage) => {
    const { username, roomId, message } = payload;

    // We are actually not using the type property for
    // anything for now. But we shall come back to this.

    // Now it is a given that our chat has been mutated
    updateChat(username, roomId, message);
  },

  // Meant to be for getting the chat history
  // getMessage: () => {},
};
