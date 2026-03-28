import type { ChatMessage } from "./chat";

export type GameActions =
  | {
      type: "createRoom";
      payload: Player & {
        role: "host";
      };
    }
  | {
      type: "joinRoom";
      payload: Player & {
        roomId: string;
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
      type: "roomJoin";
      payload: {
        host: string;
        roomCode: string;
        users: Player[];
        round: number;
      };
    }
  | {
      type: "playerLeave";
      payload: {
        id: string;
      };
    }
  | {
      type: "playerJoin";
      payload: {
        id: string;
        avatarId: number;
        username: string;
      };
    }
  | {
      type: "login";
      payload: {
        // More to be included here (the default game settings and other stuff)
        roomCode: string;
      };
    };

export type Player = {
  id: string;
  avatarId: number;
  username: string;
};
