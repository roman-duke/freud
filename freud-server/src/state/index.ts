// The in-memory store for the game state
// This is necessary because we are not using any database for this MVP
// So this kind of acts like our persistence layer that lives on as long
// as the server is alive. Using a database would be an overkill at this
// point given that all games for now are just throwaway games and there's
// currently no need for any form of game history or analytics.

import { ImageProcessRes } from "../schemas/image";
import type { Player as PlayerDTO } from "../schemas/player";
import { Question } from "../schemas/question";
import { DistributiveOmit, GameMode } from "../schemas/socket";
import { DrawGroup } from "../schemas/stroke";
import { adjectives, nouns } from "./memorable-words";

// Now we have the room. A room can be viewed like a community that consists of
// players and hosts (for the multiplayer game). We shall keep the structure as simple
// as possible for now

// Hmmm, should we store players as an array or in a map
// The order in which they joined is necessary for display on the frontend
// Actually, I think there might be a downside with storing them as an array
// For every player score to update, we have to loop through the array to find
// the player and then perform the necessary update (this is computationally expensive)

//================================== ROOM STATE ===============================//
const rooms: Map<string, Room> = new Map();

const createRoom = () => {
  const roomId = generateRoomCode(adjectives, nouns);

  const roomDetails: Room = {
    host: "",
    chat: [],
    round: 0,
    // Consider if this "startAt" bit should actually be placed here
    // or perhaps should it be scoped to a "game session"?
    startAt: 0,
    endAt: 0,
    questions: [],
    maxPlayers: 8,
    status: "idle",
    roundAnswers: 0,
    gameMode: null,
    gameCategory: null,
    gameFormat: null,
    //================== These properties should be grouped ==============//
    //==================== into the "pictionaryConfig" ===================//
    drawTime: 0,
    usedWords: [],
    customWords: [],
    drawerQueue: [],
    targetCycles: 0,
    commandGroups: [],
    // currentDrawer: [],
    //====================================================================//
  };

  rooms.set(roomId, roomDetails);

  return roomId;
};

const getRoom = (id: string) => {
  const room = rooms.get(id);
  if (!room) return;

  return room;
};

const updateRoom = (roomUpdate: Partial<Omit<Room, "id">> & { id: string }) => {
  // Get the details of the room to be updated
  const targetRoom = rooms.get(roomUpdate.id);
  if (!targetRoom) return;

  const updatedRoom = { ...targetRoom, ...roomUpdate };
  // Now update the room
  rooms.set(roomUpdate.id, updatedRoom);
};

const deleteRoom = (id: string) => {
  // Delete a room by id
  rooms.delete(id);
};

// Utility function to generate "unique" memorable code
const generateRoomCode = (adj: typeof adjectives, n: typeof nouns) => {
  // Helper function to generates a random index from the arr
  const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

  // Check for uniqueness of the code. If code exists, repeat the process until you
  // find a code that is unique. Ideally, the chances of a collision happening with the room codes
  // of other active rooms is almost negligible and this loop should typically not run more than a few
  // times. The Math shall be done during the documentation. Point to note though, is that the chances of
  // a collision happening greatly increases with the number of active rooms.
  let word;
  do {
    word = `${pick(adj)}-${pick(adj)}-${pick(n)}`;
    console.log(`Room code generated! --> ${word}`);
  } while (rooms.has(word));

  return word;
};
//==============================================================================//

//============================== PLAYER STATE ==================================//
export let players: Player[] = [];

const getPlayers = (roomId: string) => {
  return players.filter((p) => p.roomId === roomId);
};

const getPlayer = (playerId: string) => {
  return players.find((p) => p.id === playerId);
};

const addPlayer = (player: Player) => {
  players.push(player);
};

const updatePlayer = (partialPlayer: Partial<Player>) => {
  // Retrieve the details of the curent player to update
  const targetIdx = players.findIndex((val) => val.id === partialPlayer.id);

  if (targetIdx === -1) {
    throw new Error(`updatePlayer: no player with id ${partialPlayer.id}`);
  }

  // Ideally, there's meant to validation across the preceding levels
  // so by the time we get to this point, we can be certain that the
  // intended data indeed does exist
  players[targetIdx] = {
    ...players[targetIdx],
    ...(partialPlayer as Player),
  };
};

const deletePlayer = (playerId: string) => {
  // Now perform the deletion without using splice (which mutates the array in place)
  // The newer and more modern method of doing this deletion is the "toSpliced" method
  // which is viewed as an immutable splice (available in Node 20+)
  players = players.filter((p) => p.id !== playerId);
};
//===============================================================================//

//=============================== QUESTION STATE ================================//
// The question state is no longer stand alone; it is now part of the room for easier
// data manipulation and transfer. Having it standalone would be ideal given that I
// eventually plan to migrate to using a database. But having it as part of the room
// would be much easier given that the questions for a particular room are guaranteed
// to be in contiguous blocks, hence allowing for much easier access for a given room.
const getQuestion = (questionId: number, roomId: string) => {
  const room = rooms.get(roomId);
  if (!room) return;

  return room.questions[questionId];
};

// For now, we only add questions in batches
const addQuestions = (
  questions: Question[],
  roomId: string,
  replace = false,
) => {
  const room = rooms.get(roomId);
  if (!room) return;

  if (replace) {
    room.questions = questions;
  } else {
    room.questions.push(...questions);
  }
};

// const deleteQuestion = (questionId: string, roomId: string) => {
//   const room = rooms.get(roomId);
//   if (!room) return;

//   room.questions.filter((q) => q.id !== questionId);
// };
//===============================================================================//

//================================ CHAT STATE ===================================//
const updateChat = (roomId: string, message: string, username?: string) => {
  const room = rooms.get(roomId);
  if (!room) return;

  if (!username) {
    return room.chat.push({
      message,
    });
  }

  return room.chat.push({
    username,
    message,
  });
};

const getLastMessage = (roomId: string) => {
  const room = rooms.get(roomId);
  if (!room) return;

  // Retrieves the last message from the chat array
  return room.chat.at(-1);
};
//===============================================================================//

//====================================== TYPES ==================================//
// The in-memory player: the wire shape (PlayerDTO) plus server-only fields
// like `role` that never cross the boundary.
export type Player = PlayerDTO & { role: "host" | "player" };

type ProcessedImage = DistributiveOmit<ImageProcessRes, "status">;

export type Room = {
  host: string;
  chat: {
    username?: string;
    message: string;
  }[];
  questions: Question[];
  maxPlayers: number;
  round: number;
  startAt: number;
  endAt: number;
  roundAnswers: number;
  gameMode: GameMode;
  gameCategory: "general" | "personal" | null;
  gameFormat: "individual" | "team" | null;
  commandGroups: DrawGroup[];
  customWords: string[];
  drawerQueue: string[];
  usedWords: string[];
  drawTime: number;
  // Number of full draw cycles (everyone draws once per cycle) for turn-based
  // "general" Draw & Guess. Unused by personal/trivia.
  targetCycles: number;
  // `| undefined` so it can be explicitly cleared between reveal rounds under
  // exactOptionalPropertyTypes (a stale image must never resync to a joiner).
  processedImage?: ProcessedImage | undefined;

  // I think the "idle" state should represent the initial case where a host just created a room
  // The "active" state should represent when the game session is currently ongoing
  // The "finished" state is at the end of each round
  status: "idle" | "active" | "finished";
};
//================================================================================//

export {
  addPlayer,
  getPlayer,
  getPlayers,
  createRoom,
  getRoom,
  updateRoom,
  deleteRoom,
  updatePlayer,
  deletePlayer,
  getQuestion,
  addQuestions,
  // deleteQuestion,
  updateChat,
  getLastMessage,
};
