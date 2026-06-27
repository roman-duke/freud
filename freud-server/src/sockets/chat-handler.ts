import { ChatMessage, GameSocket } from "../schemas/socket";
import { chatService } from "../services/chat";
import { gameService } from "../services/game";
import { broadcastMessage } from "./game-handler";

function handleChatAction(data: ChatMessage, socket: GameSocket) {
  const player =
    data.type === "userMessage"
      ? gameService.getPlayer(data.playerId)
      : undefined;

  // First, we need to check if the player is still in the room
  if (
    data.type === "userMessage" &&
    (!player || player.roomId !== data.roomId)
  ) {
    return;
  }

  const res = chatService.postMessage(data);
  if (!res) return;

  //================ TODO: Sort out this code later ===================//
  // Now broadcast the message to all players in the room if it is a
  // regular message.
  if (res.regularMessage) {
    broadcastMessage({
      type: "multiple",
      roomId: data.roomId,
      message: {
        type: "chatMessage",
        payload: {
          // type: "userMessage",
          ...res.message,
        } as any,
      },
    });
  } else {
    broadcastMessage({
      type: "single",
      socket,
      message: {
        type: "chatMessage",
        payload: {
          type: "correctGuess",
          msg: data.message,
        } as any,
      },
    });

    broadcastMessage({
      type: "multiple",
      roomId: data.roomId,
      message: {
        type: "chatMessage",
        payload: {
          type: "correctGuess",
          // @ts-ignore
          msg: chatService.correctGuessMessage(player?.username ?? "Someone"),
        },
      },
      ignoreRecipients: [socket.playerId ?? ""],
    });
  }
  //===================================================================//
}

export { handleChatAction };
