import { fetchQuestions } from "../../db/questions";
import { ImageProcessRes } from "../../schemas/image";
import { CreateHost, CreatePlayer } from "../../schemas/player";
import { clientQuestionSchema, Question } from "../../schemas/question";
import { DistributiveOmit, GameMessageRes } from "../../schemas/socket";
import { SingleDrawGroup } from "../../schemas/stroke";
import { pixelRevealSignalMap } from "../../sockets/socket-map";
import * as GameState from "../../state";
import { Room } from "../../state";
import { similarity } from "../../utils";
import { chatService } from "../chat";

export const gameService = {
  createGameRoom: (payload: CreateHost) => {
    if (GameState.getPlayer(payload.id)) {
      // Host already exists and I am genuinely not sure what to do here
      // for now
      return;
    }

    // First, create a new game room
    const roomId = GameState.createRoom();

    // Push player to the players state, then update the room host afterwards
    const host = {
      ...payload,
      score: 0,
      roomId,
    };

    // Update the player state
    GameState.addPlayer(host);

    // Then add this player as the host to the just created game room
    const roomUpdates = {
      id: roomId,
      host: host.id,
    };
    GameState.updateRoom(roomUpdates);

    return roomId;
  },
  joinGameRoom: (payload: CreatePlayer) => {
    // For now, there isn't actually any room joining going on.
    // New players are just pushed to the players array. The discriminant
    // for players in different rooms is the roomId that exists on each player.

    // Add players only if the room is not full
    const room = GameState.getRoom(payload.roomId);

    // If the room does not exist, then return non existent message
    if (!room) {
      return {
        message: {
          type: "invalidCode",
          msg: "Room does not exist",
        },
      };
    }

    const currPlayersIds = GameState.getPlayers(payload.roomId).map(
      (player) => player.id,
    );

    if (currPlayersIds.length === room?.maxPlayers) {
      return {
        message: {
          type: "joinRejected",
          msg: "ROOM_FULL",
        },
      };
    }

    const newPlayer = {
      score: 0,
      ...payload,
    };

    GameState.addPlayer(newPlayer);

    const newMessage = {
      msg: `${newPlayer.username} joined the room.`,
      type: "joinRoom",
    };

    return chatService.postMessage({
      roomId: newPlayer.roomId,
      type: "joinRoom",
      message: newMessage.msg,
    });
  },
  getRoomDetails: (roomId: string) => {
    const roomPlayers = GameState.getPlayers(roomId).map((player) => ({
      id: player.id,
      username: player.username,
      avatarId: player.avatarId,
      score: player.score,
    }));

    const room = GameState.getRoom(roomId);
    if (!room) return;

    const roomDetails = {
      host: room.host,
      roomCode: roomId,
      round: room.round,
      users: roomPlayers,
      gameMode: room.gameMode,
      status: room.status,
      drawTime: room.drawTime,
    };

    return roomDetails;
  },
  removeRoomPlayer: (payload: { playerId: string }) => {
    const { playerId } = payload;

    // Get the room that this player belongs to
    const player = GameState.getPlayer(playerId);
    if (!player) return;

    // TODO: If the actual host leaves the room, just set system
    // to be the new host.

    GameState.deletePlayer(player.id, player.roomId);

    const newMessage = {
      msg: `${player.username} left the room.`,
      type: "leftRoom",
    };

    // If all players have left the room, then just delete the room
    const existingRoomPlayers = GameState.getPlayers(player.roomId);
    if (existingRoomPlayers.length === 0) {
      GameState.deleteRoom(player.roomId);

      // This indicates that the last player has just left the room
      // the controller uses it to perform necessary cleanups
      return true;
    } else {
      chatService.postMessage({
        roomId: player.roomId,
        type: "leftRoom",
        message: newMessage.msg,
      });
    }

    return false;
  },
  updateRoom: (roomId: string, props: Partial<Omit<Room, "id">>) => {
    GameState.updateRoom({ id: roomId, ...props });
    const room = GameState.getRoom(roomId);

    return room;
  },
  updateStrokes: (roomId: string, s: SingleDrawGroup) => {
    // Add as a new stroke object to the strokes group if id is different
    const room = GameState.getRoom(roomId);
    if (!room) return;

    const roomCommandGroups = room.commandGroups;

    if (s.command[0] === "brush" && roomCommandGroups.at(-1)?.id === s.id) {
      // Get the last line segment and push the latest line segment
      roomCommandGroups.at(-1)?.commands.push(s.command);
    } else {
      roomCommandGroups.push({ id: s.id, commands: [s.command] });
    }

    return s;
  },
  getPictionaryWord: (roomId: string) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    const currRound = room.round;
    if (currRound === undefined) return;

    return {
      word: room.customWords[currRound],
      drawTime: room.drawTime,
    };
  },
  loadGeneralTrivia: async (
    roomId: string,
    categories: string[],
    questionsCount: number,
    difficulty?: "EASY" | "MEDIUM" | "HARD" | "MIX",
  ) => {
    try {
      const questions = await fetchQuestions({
        categories,
        count: questionsCount,
        difficulty: difficulty === "MIX" ? undefined : difficulty,
      });

      gameService.createQuiz(roomId, questions, true);
      gameService.updateRoom(roomId, { gameCategory: "general" });

      // We should use a better return type
      return true;
    } catch {
      console.error("Unimplemented error");
      return false;
    }
  },
  createQuiz: (roomId: string, questions: Question[], replace = false) => {
    GameState.addQuestions(questions, roomId, replace);
  },
  getCurrRound: (roomId: string) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    return room.round;
  },
  setGradingWindow: (roomId: string, startTime: number, endTime: number) => {
    GameState.updateRoom({ id: roomId, startAt: startTime, endAt: endTime });
  },
  getRoundQuestion: (roomId: string) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    const currRound = room.round;
    if (currRound == undefined) return;

    return GameState.getQuestion(currRound, roomId);
  },
  nextRound: (roomId: string) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    // Update the round and also reset the roundAnswers to 0
    GameState.updateRoom({ id: roomId, round: ++room.round, roundAnswers: 0 });
  },
  // Game loop logic rewrite
  startGame: async (
    roomId: string,
    updateRoomAborter: (controller: AbortController) => void,
    broadcastCallback: (data: GameMessageRes) => void,
  ) => {
    // The delay value is used to accommodate for the "transport-time" buffer
    // and then to do whatever the client wishes (for instance, to show an
    // interim screen)
    const roundStartDelay = 2000;
    const roundEndDelay = 6000;

    for (;;) {
      const room = GameState.getRoom(roomId);
      if (!room) break;

      const totalRounds =
        room.gameMode === "trivia"
          ? room.questions.length
          : room.customWords.length;
      if (!room || !(room.round < totalRounds)) break;

      const controller = new AbortController();
      updateRoomAborter(controller);

      //============================== Round Intro ===========================//
      // There should be separate kind of handling for the different game modes
      // but we shall work on that on the next iteration of the refactor
      broadcastCallback({
        type: "roundIntro",
        payload: {
          round: room.round,
          roundStartDelay,
          roundEndDelay,
        },
      });

      await abortableDelay(roundStartDelay);
      //=======================================================================//

      if (room.gameMode === "trivia") {
        const q = gameService.getRoundQuestion(roomId);

        // This validates and then transforms the question object to a form that the client
        // expects. It strips out the "answer" and "difficulty" properties
        const parsedClientQuestion = clientQuestionSchema.safeParse(q);

        // TODO: Update this bit to handle to error properly
        // But for now, if the question does not exist, then basically just break from the
        // game loop (hence triggering the "gameOver" message)
        if (!q || parsedClientQuestion.error) {
          break;
        }

        const startTime = Date.now();
        // Perhaps we should consider adding a buffer period that uses
        // their ping for a more relatively network agnostic grading
        // (to be looked into in the future)
        const endTime = startTime + q.timeLimit;
        gameService.setGradingWindow(roomId, startTime, endTime);

        //============================== Round Question ======================//
        broadcastCallback({
          type: "roundQuestion",
          payload: {
            question: parsedClientQuestion.data,
          },
        });
        await abortableDelay(q.timeLimit, controller.signal);

        // For the pixelation-reveal style questions, put that in a dedicated asynchronous loop
        // time to delay before broadcasting the next pixelated image in the sequence
        // use the remaining time for the round
        // const totalImages = pImg.pixel_images.length;

        // const timeRemaining = room.endAt - Date.now();
        // const delayMs = timeRemaining / totalImages;

        // // One controller for the whole sequence — the logical unit being
        // // cancelled is the entire reveal, not a single frame. Aborting it (e.g.
        // // when everyone has answered) must stop the remaining frames from leaking.
        // const controller = new AbortController();
        // pixelRevealSignalMap.set(roomId, controller);

        // for (const img of pImg.pixel_images) {
        //   if (controller.signal.aborted) break;

        //   roundImage(img);
        //   await abortableDelay(delayMs, controller.signal);
        // }

        // pixelRevealSignalMap.delete(roomId);
        //====================================================================//

        //============================= Round Outro ==========================//
        broadcastCallback({
          type: "roundOutro",
          payload: {
            question: q,
            mode: "trivia",
            players: gameService.getPlayers(roomId),
          },
        });
        await abortableDelay(roundEndDelay);
        //====================================================================//
      } else if (room.gameMode === "pictionary") {
        const w = gameService.getPictionaryWord(roomId);
        if (!w) break;

        const startTime = Date.now();
        // Perhaps we should consider adding a buffer period that uses
        // their ping for a more relatively network agnostic grading
        // (to be looked into in the future)
        const endTime = startTime + w.drawTime;
        gameService.setGradingWindow(roomId, startTime, endTime);

        broadcastCallback({
          type: "roundWord",
          payload: {
            drawTime: w.drawTime,
            wordLength: w.word?.length ?? 0,
          },
        });
        await abortableDelay(w.drawTime, controller.signal);

        broadcastCallback({
          type: "roundOutro",
          payload: {
            word: w.word ?? "",
            mode: "pictionary",
            players: gameService.getPlayers(roomId),
          },
        });
        await abortableDelay(roundEndDelay);
      }

      // Update the current round of the room
      gameService.nextRound(roomId);
    }
    broadcastCallback({
      type: "gameOver",
      payload: {
        players: gameService.getPlayers(roomId),
      },
    });
  },
  getPlayers: (roomId: string) => {
    return GameState.getPlayers(roomId);
  },
  getPlayer: (playerId: string) => {
    return GameState.getPlayer(playerId);
  },
  resetRoom: (roomId: string) => {
    // Reset the room state back to idle
    gameService.updateRoom(roomId, {
      round: 0,
      questions: [],
      roundAnswers: 0,
      status: "idle",
      startAt: 0,
      endAt: 0,
      commandGroups: [],
      customWords: [],
      drawTime: 0,
      gameCategory: null,
    });

    // Reset all player scores to 0
    const players = GameState.getPlayers(roomId);
    for (const player of players) {
      GameState.updatePlayer({ id: player.id, score: 0 });
    }

    return gameService.getPlayers(roomId);
  },
  //============================= This needs massive rewrite ===========================//
  gradeAnswer: ({
    roomId,
    answer,
    round,
    playerId,
  }: {
    roomId: string;
    answer: string | number | boolean;
    round: number;
    playerId: string;
  }) => {
    // Get the timestamp of arrival of the player's answer
    const arrivalTimeStamp = Date.now();

    const room = GameState.getRoom(roomId);

    const currentRound = gameService.getCurrRound(roomId);
    const currentRoundQuestion = gameService.getRoundQuestion(roomId);

    if (!currentRoundQuestion) return;
    if (!room) return;

    // Block the host from answering in modes where they're not a participant
    // (e.g. pictionary where the host draws, or personal trivia where the host wrote the questions)
    if (room.host === playerId && room.gameCategory !== "general") {
      return;
    }

    const currentRoundAnswer = currentRoundQuestion.answer;

    // If we are getting the answer for a round that has already passed
    // Or we are getting the answer outside the timestamp window, then
    // just ignore
    const withinWindow =
      arrivalTimeStamp - room.startAt >= 0 &&
      room.endAt - arrivalTimeStamp >= 0;
    if (round !== currentRound || !withinWindow) {
      return;
    }

    // For the grading, higher points are given to quicker correct answers
    // Players get 100 points per correct answer and then a bonus of extra 20 points per
    // 10% of the time left capped at 50%
    const playerAnswer = answer;

    const getBonusPoints = () => {
      // Round the ratio to the nearest tenth decimal
      const timeLeftRatio =
        Math.round(
          ((room.endAt - arrivalTimeStamp) / (room.endAt - room.startAt) -
            0.5) *
            10,
        ) / 10;

      if (timeLeftRatio < 0) {
        return 0;
      }

      return timeLeftRatio * 10 * 10;
    };

    let playerRoundScore = 0;

    if (
      currentRoundQuestion.type === "multipleChoice" ||
      currentRoundQuestion.type === "T/F"
    ) {
      // Update the player's score accordingly if they got the right option
      if (playerAnswer === currentRoundAnswer) {
        playerRoundScore += 100;

        playerRoundScore += getBonusPoints();
      }
    } else if (currentRoundQuestion.type === "fillInBlank") {
      // For the fill in the blank bit, things are a bit tricky as with anything
      // that involves player input. We would use the string-similarity to give players
      // points. This is based on the "Dice coefficient" algorithm that I definitely have
      // to look at later. So only similarity indices above 0.7 would count as the correct
      // answers (I have only just chosen that arbitrarily)

      if (currentRoundAnswer.toString().length < 3) {
        if (playerAnswer === currentRoundAnswer) {
          playerRoundScore += 100;
          playerRoundScore += getBonusPoints();
        }

        return;
      }

      const similarityIndex = similarity(
        (playerAnswer as string)?.toLowerCase(),
        (currentRoundAnswer as string)?.toLowerCase(),
      );

      if (similarityIndex >= 0.7) {
        playerRoundScore += 100;
        playerRoundScore += getBonusPoints();
      }
    }

    const player = GameState.getPlayer(playerId);
    if (!player) return;

    GameState.updatePlayer({
      id: playerId,
      score: player.score + playerRoundScore,
    });

    // Update the room roundAnswers count
    GameState.updateRoom({ id: roomId, roundAnswers: room.roundAnswers + 1 });

    // For now, we shall just return true/false flags to indicate
    // that the player either got or failed the question
    return { player, isCorrect: !!playerRoundScore };
  },
  allRoomPlayersAnswered: (roomId: string) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    // In general trivia the host participates, so count all players
    const roomPlayers =
      room.gameCategory === "general"
        ? gameService.getPlayers(roomId)
        : gameService.getPlayers(roomId).filter((p) => p.role === "player");

    return room.roundAnswers === roomPlayers.length ? true : false;
  },

  //===================== Image Reveal service actions ====================//
  storeProcessedImage: (roomId: string, p: Processed) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    GameState.updateRoom({ id: roomId, processedImage: p });
  },
  // TODO: contemplate if this bit should be part of the actual game review instead
  revealProcessedImage: async (
    roomId: string,
    roundImage: (data: any) => void,
  ) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    const pImg = room.processedImage;
    if (!pImg) return;

    // Call the callback to handle the broadcast of the image to the clients
    roundImage(pImg);
  },
  //===================== Image Reveal service actions ====================//
};

// Not sure where to place this "yet"

// Also, compare this with the case where the same functionality is to be achieved
// without an abort controller
function abortableDelay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timerId = setTimeout(resolve, ms);

    if (!signal) return;

    signal.addEventListener("abort", () => {
      clearTimeout(timerId);
      resolve();
    });
  });
}

type Processed = DistributiveOmit<ImageProcessRes, "status">;
