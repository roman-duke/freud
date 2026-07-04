import type {
  CategoryType,
  FormatType,
  GameModeType,
} from "@/app/context/room-context";
import type { Question } from "@/features/game-room/lib/schema";
import type { ChatMessage } from "./chat";
import type { Command, SingleStroke } from "./stroke";

export type GameActions =
  | {
      type: "createRoom";
      payload: Omit<Player, "score" | "answered"> & {
        role: "host";
      };
    }
  | {
      type: "joinRoom";
      payload: Omit<Player, "score" | "answered"> & {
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
      type: "updateStrokes";
      payload: {
        roomId: string;
        id: number;
        command: Command;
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
      type: "configPictionary";
      payload:
        | {
            roomId: string;
            drawTime: number;
            customWords: string[];
            category: "personal";
          }
        | {
            roomId: string;
            drawTime: number;
            targetCycles: number;
            category: "general";
          };
    }
  | {
      type: "configGeneralTrivia";
      payload: {
        roomId: string;
        categories: string[];
        // empty / omitted = all formats (the "mix" case)
        formats?: ("text" | "image" | "rebus" | "reveal")[];
        totalQuestions: number;
        difficulty: "EASY" | "MEDIUM" | "HARD" | "MIX";
      };
    }
  | {
      type: "startGame";
      payload: {
        roomId: string;
      };
    }
  | {
      type: "setGameMode";
      payload: {
        roomId: string;
        gameMode: GameModeType;
        gameFormat: FormatType | null;
        gameCategory: CategoryType | null;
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
    }
  | {
      type: "rejoinRoom";
      payload: {
        playerId: string;
      };
    }
  | {
      type: "clearCanvas";
      payload: {
        roomId: string;
      };
    }
  | {
      type: "startImageReveal";
      payload: {
        roomId: string;
      };
    }
  | {
      type: "resetRoom";
      payload: {
        roomId: string;
      };
    }
  | {
      // Sent by a late joiner that wishes to get the current
      // state of question so as to catch-up mid round.
      type: "requestRoundState";
      payload: {
        roomId: string;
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
        message: string;
        username: string;
        playerId: string;
      };
    };

// Message responses via the web socket
type RoundIntro = {
  type: "roundIntro";
  payload: {
    roundEndDelay: number;
    roundStartDelay: number;
    round: number;
  };
};

type PictionaryOutro = {
  mode: "pictionary";
  word: string;
  roundImage?: string | undefined;
};

type TriviaOutro = {
  mode: "trivia";
  qAnswer: QuestionAnswer;
};

type RoundOutro = {
  type: "roundOutro";
  payload: {
    players: Player[];
  } & (PictionaryOutro | TriviaOutro);
};

type RoundQuestion = {
  type: "roundQuestion";
  payload: QuestionRound;
};

type RoundWordQuestion = {
  type: "roundWordLength";
  payload: {
    drawTime: number;
    // Per-word character counts, e.g. "Albert Einstein" -> [6, 8]. Preserves the
    // word boundaries a single total length would collapse.
    wordLengths: number[];
  };
};

type RoundWord = {
  type: "roundWord";
  payload: WordRound;
};

export type AppMessageRes =
  | {
      type: "chatMessage";
      payload: ChatMessage;
    }
  | {
      type: "gameSetting";
      payload: {
        gameMode: GameModeType;
        gameFormat: FormatType;
        gameCategory: CategoryType;
      };
    }
  | {
      type: "roomSetting";
      payload: {
        maxPlayers: number;
      };
    }
  | {
      type: "rejoinFailed";
    }
  | {
      type: "stroke";
      payload: SingleStroke;
    }
  | RoundIntro
  | RoundQuestion
  | RoundWord
  | RoundWordQuestion
  | RoundOutro
  | {
      type: "roomJoin";
      payload: {
        host: string;
        roomCode: string;
        users: Player[];
        round: number;
        gameMode: GameModeType | null;
        gameFormat: FormatType | null;
        gameCategory: CategoryType | null;
        status: "idle" | "active" | "finished";
        drawTime: number;
        currentDrawerId: string;
      };
    }
  | {
      type: "answerGrade";
      payload: {
        isCorrect: boolean;
      };
    }
  | {
      type: "questionsCreated" | "pictionarySet";
      message: string;
    }
  | {
      type: "triviaConfigError";
      payload: {
        message: string;
      };
    }
  | {
      type: "gameOver";
      payload: {
        players: Player[];
      };
    }
  | {
      type: "joinRejected";
      payload: {
        message: string;
      };
    }
  | {
      type: "invalidCode";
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
        score: number;
        answered: boolean;
      };
    }
  | {
      type: "playerDrawing";
      payload: {
        delay: number;
        playerId: string;
      };
    }
  | {
      type: "login";
      payload: {
        // More to be included here (the default game settings and other stuff)
        roomCode: string;
      };
    }
  | {
      type: "clearCanvas";
      payload: {
        roomId: string;
      };
    }
  | {
      type: "imageReveal";
      payload: {
        data: ProcessedImage | string;
      };
    }
  | {
      type: "roomReset";
      payload: {
        players: Player[];
      };
    };

export type EdgeResponse = {
  mode: "sobel" | "canny";
  num_contours: number;
  contours: [number, number][][];
  width: number;
  height: number;
};

// export type PixelResponse = {
//   mode: "pixel";
//   upscaled: boolean;
//   pixel_images: string[];
//   width: number;
//   height: number;
// };

export type ProcessedImage = EdgeResponse;

export type Player = {
  id: string;
  avatarId: number;
  username: string;
  score: number;
  answered: boolean;
};

type QuestionRound = {
  // round: number;
  // roundStartDelay: number;
  // roundEndDelay: number;
  question: DistributiveOmit<Question, "answer" | "hint">;
  // Present only when replaying an in-flight question to a late joiner. The
  // client resumes its display timer from this rather than the full timeLimit.
  remainingMs?: number;
};

export type QuestionAnswer = RemoveNullish<
  DistributivePick<Question, "answer" | "imageUrl" | "type">
>;

type WordRound = {
  drawTime: number;
  word: string;
};

// Utility Type
export type DistributiveOmit<T, K extends PropertyKey> = T extends T
  ? Omit<T, K>
  : never;

export type DistributivePick<T, K extends keyof T> = T extends T
  ? Pick<T, K>
  : never;

export type RemoveNullish<T> = {
  [K in keyof T]-?: Exclude<T[K], null | undefined>;
};
