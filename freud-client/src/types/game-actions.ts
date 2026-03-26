import type { ChatMessage } from "./chat";

export type GameActions =
  | {
      type: "createRoom";
      payload: {
        id: string;
        username: string;
        role: "host";
      };
    }
  | {
      type: "joinRoom";
      payload: {
        id: string;
        roomId: string;
        username: string;
        role: "player";
      };
    }
  | {
      type: "createQuiz";
      payload: any;
    }
  | {
      type: "submitAnswer";
      payload: any;
    };

// Message requests via the web socket
export type AppMessageReq =
  | {
      type: "game";
      body: GameActions;
    }
  | {
      type: "chat";
      body: any;
    };

// Message responses via the web socket
export type AppMessageRes =
  | {
      type: "chatMessage";
      payload: ChatMessage;
    }
  | {
      type: "roomCode";
      payload: {
        roomCode: string;
      };
    }
  | {
      type: "login";
      payload: {
        roomCode: string;
      };
    };
