import type { Question } from "../features/game-room/lib/schema";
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
      type: "updateMaxPlayers";
      payload: {
        roomId: string;
        maxPlayers: number;
      };
    }
  | {
      type: "createQuestions";
      payload: {
        roomId: string;
        questions: Question[];
      };
    }
  | {
      type: "startRound";
      payload: {
        roomId: string;
      };
    }
  | {
      type: "submitAnswer";
      payload: {
        round: number;
        roomId: string;
        playerId: string;
        answer: string | number | boolean;
      };
    };

// Message requests via the web socket
export type AppMessageReq =
  | {
      type: "game";
      body: GameActions;
    }
  | {
      type: "chat";
      body: {
        type: "userMessage";
        roomId: string;
        username: string;
        message: string;
      };
    };

// Message responses via the web socket
export type AppMessageRes =
  | {
      type: "chatMessage";
      payload: ChatMessage;
    }
  | {
      type: "gameSetting";
      payload: {
        maxPlayers: number;
      };
    }
  | {
      type: "roundOver";
      payload: {
        players: Player[];
      };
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
      type: "roundStart";
      payload: QuestionRound;
    }
  | {
      type: "answerGrade";
      payload: {
        isCorrect: boolean;
      };
    }
  | {
      type: "questionsCreated";
      message: string;
    }
  | {
      type: "gameOver";
      payload: {
        users: Player[];
      };
    }
  | {
      type: "joinRejected";
      payload: {
        message: string;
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
  score?: number;
};

type QuestionRound = {
  round: number;
  delay: number;
  question: DistributiveOmit<Question, "answer" | "hint">;
};

// Utility Type
export type DistributiveOmit<T, K extends PropertyKey> = T extends T
  ? Omit<T, K>
  : never;
