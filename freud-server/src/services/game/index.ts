import { readFile } from "node:fs/promises";
import path from "node:path";
import { fetchQuestions } from "../../db/questions";
import { ImageProcessRes } from "../../schemas/image";
import { CreateHost, CreatePlayer } from "../../schemas/player";
import { clientQuestionSchema, Question } from "../../schemas/question";
import {
  DistributiveOmit,
  GameMessageRes,
  QuestionAnswer,
} from "../../schemas/socket";
import { SingleDrawGroup } from "../../schemas/stroke";
import * as GameState from "../../state";
import { Room } from "../../state";
import { drawWords } from "../../state/draw-words";
import { similarity } from "../../utils";
import { chatService } from "../chat";
import { processImage } from "../image";

// Where the trivia images live on disk (the server reads them to pixelate the
// reveal frames). In dev, Vite serves them from freud-client/public; in prod,
// Vite builds public/ -> dist/, so they live in freud-client/dist (the same
// base your express.static serves). Assumes cwd = freud-server; override with
// TRIVIA_IMAGE_DIR if you launch the process from somewhere else.
const TRIVIA_IMAGE_DIR =
  process.env.TRIVIA_IMAGE_DIR ??
  path.join(
    process.cwd(),
    "..",
    "freud-client",
    process.env.NODE_ENV === "production" ? "dist" : "public",
  );

// Disconnect grace windows (ms). A mid-game drop can stall the round (a stalled
// drawer, or an unanswered question), so keep that window tight. Pre-game and
// post-game have nothing to stall, so give a generous window — someone who
// briefly backgrounds the app while the room fills shouldn't get evicted.
const LOBBY_GRACE_PERIOD = 180_000;
const ACTIVE_GRACE_PERIOD = 10_000;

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
      answered: false,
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
      answered: false,
      ...payload,
    };

    GameState.addPlayer(newPlayer);

    const newMessage = {
      msg: `${newPlayer.username} joined the room.`,
      type: "joinRoom",
    };

    return {
      message: {
        type: "joinRoom",
        msg: newMessage.msg,
      },
    };
  },
  getRoomDetails: (roomId: string) => {
    const roomPlayers = GameState.getPlayers(roomId).map((player) => ({
      id: player.id,
      username: player.username,
      avatarId: player.avatarId,
      score: player.score,
      answered: player.answered,
    }));

    const room = GameState.getRoom(roomId);
    if (!room) return;

    const roomDetails = {
      host: room.host,
      roomCode: roomId,
      round: room.round,
      users: roomPlayers,
      gameMode: room.gameMode,
      gameFormat: room.gameFormat,
      gameCategory: room.gameCategory,
      status: room.status,
      drawTime: room.drawTime,
      // This is a fragile element that we are currently using
      // This is due to the fact that the current drawer can
      // essentially leave mid-round
      currentDrawerId: room.drawerQueue[0],
    };

    return roomDetails;
  },
  // Owns the "which phase gets how much grace" policy so the transport layer
  // just asks for a duration. Active rounds get a tight window (a dropped player
  // can stall the round); lobby/finished get a generous one.
  getDisconnectGracePeriod: (playerId: string) => {
    const player = GameState.getPlayer(playerId);
    const room = player ? GameState.getRoom(player.roomId) : undefined;

    return room?.status === "active"
      ? ACTIVE_GRACE_PERIOD
      : LOBBY_GRACE_PERIOD;
  },
  removeRoomPlayer: (playerId: string) => {
    // Get the room that this player belongs to
    const player = GameState.getPlayer(playerId);
    if (!player) return;

    // TODO: If the actual host leaves the room in a dirty fashion,
    // then perform a host transfer to the next person in the room.
    // For clean leaves, a manual transfer (decided by the host) would
    // be performed.

    GameState.deletePlayer(player.id);

    const newMessage = {
      msg: `${player.username} left the room.`,
      type: "leftRoom",
    };

    // Confirm if the player about to leave is a currentDrawer (in pictionary mode)
    // if true, abort the current asynchronous turn and move to the next drawer in the queue
    const room = gameService.getRoomDetails(player.roomId);
    const isCurrentDrawer = room?.currentDrawerId === player.id;

    // If all players have left the room, then just delete the room
    const remainingPlayersCount = GameState.getPlayers(player.roomId).length;
    if (remainingPlayersCount === 0) {
      GameState.deleteRoom(player.roomId);
    } else if (remainingPlayersCount === 1) {
      // Abort any pending asynchronous operations and delete the reference
      signalMap.get(player.roomId)?.abort();
      signalMap.delete(player.roomId);
    } else if (isCurrentDrawer) {
    } else {
      chatService.postMessage({
        roomId: player.roomId,
        type: "leftRoom",
        message: newMessage.msg,
      });
    }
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

    if (room.gameCategory === "personal") {
      return {
        word: room.customWords[currRound],
        drawTime: room.drawTime,
      };
    } else if (room.gameCategory === "general") {
      // For general mode, we pick a random word from our word bank and then
      // check that the word does not appear in our usedWords field
      let chosenWord: string;

      do {
        // Helper function to choose a random element from an array
        const pick = (arr: string[]) =>
          arr[Math.floor(Math.random() * arr.length)];

        chosenWord = `${pick(drawWords)}`;
      } while (room.usedWords.includes(chosenWord));

      gameService.updateRoom(roomId, {
        usedWords: [...room.usedWords, chosenWord],
      });

      // This basically turns out to be a system-chosen word
      return {
        word: chosenWord,
        drawTime: room.drawTime,
      };
    }
  },
  loadGeneralTrivia: async (
    roomId: string,
    categories: string[],
    questionsCount: number,
    formats?: string[],
    difficulty?: "EASY" | "MEDIUM" | "HARD" | "MIX",
  ): Promise<{ ok: true } | { ok: false; reason: "empty" | "error" }> => {
    try {
      const questions = await fetchQuestions({
        categories,
        count: questionsCount,
        // empty selection = all formats (the "mix" case)
        formats: formats && formats.length > 0 ? formats : undefined,
        difficulty: difficulty === "MIX" ? undefined : difficulty,
      });

      // Guard against an empty draw (e.g. Math + Image): don't start a game
      // with no questions — let the host broaden their selection instead.
      if (questions.length === 0) {
        return { ok: false, reason: "empty" };
      }

      gameService.createQuiz(roomId, questions, true);
      gameService.updateRoom(roomId, { gameCategory: "general" });

      return { ok: true };
    } catch {
      console.error("Failed to load general trivia");
      return { ok: false, reason: "error" };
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
  // This gets the catch-up question for a late joiner with the time remaining
  // If the gradeWindow has been exceeded, then basically do nothing. The client
  // just waits for the next round to start.
  getResyncQuestion: (roomId: string) => {
    const room = GameState.getRoom(roomId);
    if (!room || room.status !== "active") return null;

    const q = gameService.getRoundQuestion(roomId);
    const parsedClientQuestion = clientQuestionSchema.safeParse(q);
    if (!q || !parsedClientQuestion.success) return null;

    const remainingMs = room.endAt - Date.now();
    if (remainingMs <= 0) return null;

    // Reveal questions withhold the imageUrl and render purely from streamed
    // frames, so a joiner needs the frame the room is currently on — otherwise
    // they'd see an empty media box. We calculate how much time has elapsed and
    // use that to figure out the current frame that the rest of the room sees.
    let revealFrame: string | undefined;
    const processed = room.processedImage;
    if (parsedClientQuestion.data.format === "reveal" && processed) {
      const frames =
        processed.mode === "pixel"
          ? processed.pixel_images
          : processed.mode === "blur"
            ? processed.blur_images
            : [];

      if (frames.length > 0) {
        const elapsed = Date.now() - room.startAt;
        const idx = Math.min(
          frames.length - 1,
          Math.floor((elapsed / q.timeLimit) * frames.length),
        );
        revealFrame = frames[idx];
      }
    }

    return { question: parsedClientQuestion.data, remainingMs, revealFrame };
  },
  nextRound: (roomId: string) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    // Update the round
    GameState.updateRoom({ id: roomId, round: ++room.round });
  },
  resetRoomAnswers: (roomId: string) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    GameState.updateRoom({ id: roomId, roundAnswers: 0 });
  },
  // Game loop logic rewrite
  startGame: async (
    roomId: string,
    requesterId: string,
    broadcastCallback: (
      data: GameMessageRes,
      audience?:
        | {
            kind: "all";
          }
        | {
            kind: "only";
            playerId: string;
          }
        | {
            kind: "exclude";
            playerIds: string[];
          },
    ) => void,
  ) => {
    // The delay value is used to accommodate for the "transport-time" buffer
    // and then to do whatever the client wishes (for instance, to show an
    // interim screen)
    const roundStartDelay = 2000;
    const roundEndDelay = 6000;

    const room = GameState.getRoom(roomId);
    if (!room) return;

    // Authorization: only the room host may start the game
    if (room.host !== requesterId) return;

    // Idempotency guard: do nothing if a game is already in progress
    if (room.status === "active") return;

    // Update the status of the room to active before game loop starts
    gameService.updateRoom(roomId, { status: "active" });

    for (;;) {
      const room = GameState.getRoom(roomId);
      if (!room) break;

      const totalRounds =
        room.gameMode === "trivia"
          ? room.questions.length
          : room.gameCategory === "general"
            ? room.targetCycles
            : room.customWords.length;
      if (!room || !(room.round < totalRounds)) break;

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
        // Update the signal map
        const controller = new AbortController();
        signalMap.set(roomId, controller);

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

        const openQuestion = () => {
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
        };

        //============================== Round Question ======================//
        // If the selected question has the "reveal" format, then call the python service
        // to perform the reveal encoding ("pixelation" or "blur" at random)
        if (parsedClientQuestion.data.format === "reveal") {
          const reviewStyle = ["pixel", "blur"] as const;
          const randomizedReviewStyle =
            reviewStyle[Math.floor(Math.random() * reviewStyle.length)]!;

          // Drop any prior round's frames up front.
          GameState.updateRoom({ id: roomId, processedImage: undefined });

          // Wrap potential throwables in a try/catch
          let frames: string[] = [];
          try {
            const fileBuffer = await readFile(
              `${TRIVIA_IMAGE_DIR}${q.imageUrl}`,
            );
            const p = await processImage(fileBuffer, {
              roomId,
              mode: randomizedReviewStyle,
            });
            frames =
              p.mode === "pixel"
                ? p.pixel_images
                : p.mode === "blur"
                  ? p.blur_images
                  : [];

            // Store the processed image so that we can easily review it later
            // on. This would exactly come in handy when we wish to send the image
            // to a late joiner.
            gameService.storeProcessedImage(roomId, p);
          } catch (err) {
            console.error(
              `Reveal processing failed for room ${roomId}; running a plain round instead:`,
              err,
            );
          }

          openQuestion();

          const c = (f: string) => {
            broadcastCallback({
              type: "imageReveal",
              payload: {
                data: f,
              },
            });
          };

          // If for some reason there are no frames to be streamed here, then skip to the next round.
          if (frames.length > 0) {
            await streamRevealFrames(q.timeLimit, frames, controller.signal, c);
          } else {
            continue;
          }
        } else {
          openQuestion();
          await abortableDelay(q.timeLimit, controller.signal);
        }

        //====================================================================//

        //============================= Round Outro ==========================//
        broadcastCallback({
          type: "roundOutro",
          payload: {
            qAnswer: toQuestionAnswer(q),
            mode: "trivia",
            players: gameService.getPlayers(roomId),
          },
        });

        // Reset the "answered" field to false at the end of each round
        gameService.getPlayers(roomId).forEach((p) => {
          GameState.updatePlayer({ id: p.id, answered: false });
        });
        await abortableDelay(roundEndDelay);
        //====================================================================//
      } else if (room.gameMode === "pictionary") {
        // At the start of a "general" pictionary round, seed the "drawerQueue"
        // with the list of all players in the room that are drawers (basically
        // all players in the room).
        if (room.gameCategory === "general") {
          const drawers = gameService.getPlayers(roomId).map((p) => p.id);
          gameService.updateRoom(roomId, { drawerQueue: drawers });
        } else if (room.gameCategory === "personal") {
          // For the personal mode, the drawerQueue would contain just the host
          gameService.updateRoom(roomId, { drawerQueue: [room.host] });
        }

        const updatedRoom = GameState.getRoom(roomId);
        if (!updatedRoom) break;

        // We get a snapshot of the drawerQueue at the start of the round
        // because in each iteration, we actually mutate the drawerQueue
        const queue = updatedRoom.drawerQueue.slice();
        for (const currentDrawerId of queue) {
          // Drop any prior round's frames up front.
          GameState.updateRoom({ id: roomId, processedImage: undefined });

          const turnController = new AbortController();
          signalMap.set(roomId, turnController);

          // Get the word for each turn
          const w = gameService.getPictionaryWord(roomId);
          if (!w?.word) break;

          // Now, add it to our customWords field on the room object
          // in the general mode case
          // TODO: Code smell. Not obvious to a reader why this is here
          if (room.gameCategory === "general") {
            gameService.updateRoom(roomId, {
              customWords: [...updatedRoom.customWords, w.word],
            });
          }

          // Broadcast the actual word to the current drawer (should act as turn intro)
          // and then broadcast to everyone in the room that the player is drawing

          const turnIntroDelay = 3000;
          broadcastCallback(
            {
              type: "roundWord",
              payload: {
                drawTime: w.drawTime,
                word: w.word,
              },
            },
            {
              kind: "only",
              playerId: currentDrawerId,
            },
          );

          broadcastCallback({
            type: "playerDrawing",
            payload: {
              delay: turnIntroDelay,
              playerId: currentDrawerId,
            },
          });

          // Forced delay to enable the turn intro to be shown to both the drawer
          // and the guessers
          await abortableDelay(turnIntroDelay);

          const startTime = Date.now();
          // Perhaps we should consider adding a buffer period that uses
          // their ping for a more relatively network agnostic grading
          // (to be looked into in the future)
          const endTime = startTime + w.drawTime;
          gameService.setGradingWindow(roomId, startTime, endTime);

          // Broadcast the length of the word to the guessers in the room
          broadcastCallback(
            {
              type: "roundWordLength",
              payload: {
                drawTime: w.drawTime,
                // One length per word so the client can render separated blank
                // groups; trim/collapse whitespace to avoid zero-length words.
                wordLengths: w.word
                  .trim()
                  .split(/\s+/)
                  .map((seg) => seg.length),
              },
            },
          );

          await abortableDelay(w.drawTime, turnController.signal);

          // At the end of the round, remove the current drawer from the
          // drawer queue
          updatedRoom.drawerQueue.shift();

          // Broadcast end of round message to all participants in the room
          // in the case of "general" game category, this is not exactly
          // a "roundOutro" in the typical sense. It is a turn outro, but they
          // serve the same purpose of revealing the word to all members of the
          // room. If the client opted to use the linarov tool, reveal the image
          // that was uploaded to everyone.

          const r = GameState.getRoom(roomId);

          broadcastCallback({
            type: "roundOutro",
            payload: {
              word: w.word,
              mode: "pictionary",
              players: gameService.getPlayers(roomId),
              roundImage: revealImageOf(r?.processedImage),
            },
          });
          gameService.getPlayers(roomId).forEach((p) => {
            GameState.updatePlayer({ id: p.id, answered: false });
          });
          await abortableDelay(roundEndDelay);

          gameService.resetRoomAnswers(roomId);
        }
      }

      // Update the current round of the room
      gameService.nextRound(roomId);

      // Reset the count of submitted answers
      gameService.resetRoomAnswers(roomId);
    }

    gameService.updateRoom(roomId, { status: "finished" });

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
      usedWords: [],
      drawTime: 0,
      targetCycles: 0,
      drawerQueue: [],
      gameCategory: null,
    });

    // Reset all player scores to 0
    const players = GameState.getPlayers(roomId);
    for (const player of players) {
      GameState.updatePlayer({ id: player.id, score: 0 });
    }

    // Clean up any active game loop abort controller, if any
    signalMap.delete(roomId);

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
    const player = GameState.getPlayer(playerId);

    if (!player || !room || currentRound === undefined) return;
    // Ignore the response made by a player who has already responded
    if (player.answered) return;

    // For the grading, higher points are given to quicker correct answers
    // Players get 100 points per correct answer and then a bonus of extra 20 points per
    // 10% of the time left capped at 50%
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
    const playerAnswer = answer;

    // If we are getting the answer for a round that has already passed
    // Or we are getting the answer outside the timestamp window, then
    // just ignore
    const withinWindow =
      arrivalTimeStamp - room.startAt >= 0 &&
      room.endAt - arrivalTimeStamp >= 0;
    if (round !== currentRound || !withinWindow) {
      return;
    }

    if (room.gameMode == "trivia") {
      // Block the host from answering in personal mode of trivia
      if (room.host === playerId && room.gameCategory !== "general") {
        return;
      }

      const currentRoundQuestion = gameService.getRoundQuestion(roomId);
      if (!currentRoundQuestion) return;

      const currentRoundAnswer = currentRoundQuestion.answer;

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
        } else {
          const similarityIndex = similarity(
            (playerAnswer as string)?.toLowerCase(),
            (currentRoundAnswer as string)?.toLowerCase(),
          );

          if (similarityIndex >= 0.7) {
            playerRoundScore += 100;
            playerRoundScore += getBonusPoints();
          }
        }
      }

      // update the flag of the player to "answered"
      GameState.updatePlayer({ id: player.id, answered: true });

      // Update the room roundAnswers count once an answer has been received
      GameState.updateRoom({ id: roomId, roundAnswers: room.roundAnswers + 1 });
    } else if (room.gameMode === "pictionary") {
      const currentDrawerId = room.drawerQueue[0];
      if (playerId === currentDrawerId) return;

      const currentRoundWord = room.customWords[currentRound];
      if (!currentRoundWord) return;

      if (currentRoundWord.length < 3) {
        if (playerAnswer.toString().toLowerCase() === currentRoundWord) {
          playerRoundScore += 100;
          playerRoundScore += getBonusPoints();
        }
      } else {
        const similarityIndex = similarity(
          playerAnswer.toString().toLowerCase(),
          currentRoundWord.toLowerCase(),
        );

        if (similarityIndex >= 0.7) {
          playerRoundScore += 100 + getBonusPoints();
        }
      }

      if (playerRoundScore !== 0) {
        // update the flag of the player to "answered"
        GameState.updatePlayer({ id: player.id, answered: true });

        // Update the room roundAnswers count
        GameState.updateRoom({
          id: roomId,
          roundAnswers: room.roundAnswers + 1,
        });
      }
    }

    GameState.updatePlayer({
      id: playerId,
      score: player.score + playerRoundScore,
    });

    gameService.endRoundIfAllSubmitted(roomId);

    // return true/false flags to indicate that the player
    // either failed the question or answered it correctly
    return { player, isCorrect: !!playerRoundScore };
  },
  endRoundIfAllSubmitted: (roomId: string) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    // In all personal game categories, the host does not participate
    // In general trivia, everyone participates
    // In general pictionary, the drawer does not participate

    const roomPlayers = gameService.getPlayers(roomId).filter((p) => {
      if (room.gameCategory === "personal") {
        return p.role === "player";
      } else if (
        room.gameMode === "pictionary" &&
        room.gameCategory === "general"
      ) {
        const currentDrawerId = room.drawerQueue[0];
        return p.id !== currentDrawerId;
      } else {
        return true;
      }
    });

    const allAnswered = room.roundAnswers === roomPlayers.length ? true : false;

    if (allAnswered) {
      const roundController = signalMap.get(roomId);
      if (!roundController) return;
      roundController.abort();
    }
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

// Trims a full question down to the answer-reveal payload. The per-branch
// switch is deliberate: reading q.type / q.answer into a fresh object literal
// would widen them independently and sever the discriminated-union link between
// them, so narrowing here keeps each returned shape assignable to one branch.
function toQuestionAnswer(q: Question): QuestionAnswer {
  switch (q.type) {
    case "multipleChoice":
      return { type: q.type, answer: q.answer, imageUrl: q.imageUrl };
    case "fillInBlank":
      return { type: q.type, answer: q.answer, imageUrl: q.imageUrl };
    case "T/F":
      return { type: q.type, answer: q.answer, imageUrl: q.imageUrl };
  }
}

// Surface the processed image (if the processing algorithm was via the neural model)
// at roundOutro during pictionary mode. The other processing algorithms do not have
// reveal_image field
function revealImageOf(processed: Room["processedImage"]): string | undefined {
  return processed?.mode === "informative" ? processed.reveal_image : undefined;
}

// Not sure where to place these "yet"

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

async function streamRevealFrames(
  totalMs: number,
  frames: string[],
  signal: AbortSignal,
  callback: (f: string) => void,
) {
  const framesLength = frames.length;
  const delayMs = totalMs / framesLength;

  for (const frame of frames) {
    if (signal.aborted) break;
    callback(frame);
    await abortableDelay(delayMs, signal);
  }
}

type Processed = DistributiveOmit<ImageProcessRes, "status">;

// in-memory state of the link between room and the respective controller for
// canceling async round operations
const signalMap = new Map<string, AbortController>();

// in-memory state of the link between room and the controller for canceling
// async pixel reveal operations
// const pixelRevealSignalMap = new Map<string, AbortController>();
