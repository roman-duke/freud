import z from "zod";
import { createHostSchema, createPlayerSchema, Player } from "./player";
import { WebSocket } from "ws";
import { Question, questionSchema } from "./question";
import { Room } from "../state";
import { SingleDrawGroup, singleDrawGroupSchema } from "./stroke";
import { ImageProcessRes } from "./image";

const gameModeSchema = z.enum(["trivia", "pictionary"]).nullable();
const gameCategorySchema = z.enum(["personal", "general"]).nullable();
const gameFormatSchema = z.enum(["individual", "team"]).nullable();
export type GameMode = z.infer<typeof gameModeSchema>;

const gameMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("createRoom"),
    payload: createHostSchema,
  }),
  z.object({
    type: z.literal("joinRoom"),
    payload: createPlayerSchema,
  }),
  z.object({
    type: z.literal("rejoinRoom"),
    payload: z.object({
      playerId: z.uuidv4(),
    }),
  }),
  z.object({
    type: z.literal("leaveRoom"),
    payload: z.object({
      playerId: z.uuidv4(),
    }),
  }),
  z.object({
    type: z.literal("updateMaxPlayers"),
    payload: z.object({
      roomId: z.string(),
      maxPlayers: z.number().min(2).max(12),
    }),
  }),
  z.object({
    type: z.literal("createQuestions"),
    payload: z.object({
      roomId: z.string(),
      questions: questionSchema.array().min(2),
    }),
  }),
  z.object({
    type: z.literal("configPictionary"),
    // For "personal" game category, host supplies the words.
    // For "general", the host supplies a cycle count and the system
    // picks words per turn.
    payload: z.discriminatedUnion("category", [
      z.object({
        roomId: z.string(),
        drawTime: z.number(),
        category: z.literal("personal"),
        customWords: z.string().min(1).array().min(1),
      }),
      z.object({
        roomId: z.string(),
        drawTime: z.number(),
        category: z.literal("general"),
        targetCycles: z.number().int().min(1),
      }),
    ]),
  }),
  z.object({
    type: z.literal("configGeneralTrivia"),
    payload: z.object({
      roomId: z.string(),
      totalQuestions: z.number(),
      categories: z.array(z.string()),
      // empty / omitted = all formats (the "mix" case)
      formats: z.array(z.enum(["text", "image", "rebus", "reveal"])).optional(),
      difficulty: z.enum(["EASY", "MEDIUM", "HARD", "MIX"]),
    }),
  }),
  z.object({
    type: z.literal("startGame"),
    payload: z.object({
      roomId: z.string(),
    }),
  }),
  z.object({
    type: z.literal("setGameMode"),
    payload: z.object({
      roomId: z.string(),
      gameMode: gameModeSchema,
      gameFormat: gameFormatSchema,
      gameCategory: gameCategorySchema,
    }),
  }),
  z.object({
    type: z.literal("updateStrokes"),
    payload: z.object({
      roomId: z.string(),
      ...singleDrawGroupSchema.shape,
    }),
  }),
  z.object({
    type: z.literal("clearCanvas"),
    payload: z.object({
      roomId: z.string(),
    }),
  }),
  z.object({
    type: z.literal("submitAnswer"),
    payload: z.object({
      round: z.number(),
      roomId: z.string(),
      playerId: z.string(),
      answer: z.union([z.number(), z.string(), z.boolean()]),
    }),
  }),
  z.object({
    type: z.literal("startImageReveal"),
    payload: z.object({
      roomId: z.string(),
    }),
  }),
  z.object({
    type: z.literal("resetRoom"),
    payload: z.object({
      roomId: z.string(),
    }),
  }),
  z.object({
    // Sent by a late joiner once it has mounted into an active game room, to
    // pull the in-flight round so it can catch up mid-round.
    type: z.literal("requestRoundState"),
    payload: z.object({
      roomId: z.string(),
    }),
  }),
]);

export type GameMessageReq = z.infer<typeof gameMessageSchema>;

const baseFields = {
  roomId: z.string(),
  message: z.string(),
};

const systemMessageSchema = z.enum([
  "roomOwner",
  "leftRoom",
  "joinRoom",
  "likedQuestion",
  "dislikedQuestion",
  "correctGuess",
  "revealAnswer",
  "activeQuestion",
]);

export const chatMessageSchema = z.discriminatedUnion("type", [
  z.object({
    ...baseFields,
    type: z.literal("userMessage"),
    playerId: z.uuidv4(),
    username: z.string(),
  }),
  ...systemMessageSchema.options.map((type) =>
    z.object({
      ...baseFields,
      type: z.literal(type),
    }),
  ),
]);

export type ChatMessage = z.infer<typeof chatMessageSchema>;

// The data received by the web socket
export const socketMessageReqSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("game"),
    body: gameMessageSchema,
  }),
  z.object({
    type: z.literal("chat"),
    body: chatMessageSchema,
  }),
]);

export type SocketMessageReq = z.infer<typeof socketMessageReqSchema>;

export type GameSocket = WebSocket & {
  playerId?: string;
  roomId?: string;
  isAlive?: boolean;
};

// Response messages
export type RoundIntro = {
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

export type QuestionAnswer = DistributivePick<
  Question,
  "answer" | "imageUrl" | "type"
>;

type TriviaOutro = {
  mode: "trivia";
  qAnswer: QuestionAnswer;
};

export type RoundOutro = {
  type: "roundOutro";
  payload: {
    players: Player[];
  } & (PictionaryOutro | TriviaOutro);
};

export type RoundQuestion = {
  type: "roundQuestion";
  payload: QuestionRound;
};

export type RoundWordQuestion = {
  type: "roundWordLength";
  payload: WordQuestionRound;
};

export type RoundWord = {
  type: "roundWord";
  payload: WordRound;
};

export type GameMessageRes =
  | {
      type: "chatMessage";
      payload: ChatMessage;
    }
  | {
      type: "stroke";
      payload: SingleDrawGroup;
    }
  | {
      type: "gameSetting";
      payload: Partial<Room>;
    }
  | {
      type: "roomSetting";
      payload: {
        maxPlayers: number;
      };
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
        // Update this typing later
        gameCategory: string;
        gameFormat: string;
        gameMode: string;
      };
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
      type: "triviaConfigError";
      payload: {
        message: string;
      };
    }
  | {
      type: "pictionarySet";
      message: string;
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
      type: "playerDrawing";
      payload: {
        delay: number;
        playerId: string;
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
        data: DistributiveOmit<ImageProcessRes, "status"> | string;
      };
    }
  | {
      type: "roomReset";
      payload: {
        players: Omit<Player, "roomId" | "role">[];
      };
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

type WordQuestionRound = {
  drawTime: number;
  // Per-word character counts, e.g. "Albert Einstein" -> [6, 8]. Preserves the
  // word boundaries a single total length would collapse.
  wordLengths: number[];
};

type WordRound = {
  drawTime: number;
  word: string;
};

type WordHint = {
  hint: string;
};

// Utility Type
export type DistributiveOmit<T, K extends PropertyKey> = T extends T
  ? Omit<T, K>
  : never;

export type DistributivePick<T, K extends keyof T> = T extends T
  ? Pick<T, K>
  : never;
