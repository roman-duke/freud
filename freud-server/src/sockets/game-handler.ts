import { DistributiveOmit, GameMessageReq, GameMessageRes, GameSocket } from "../schemas/socket";
import { gameService } from "../services/game";
import { timerIdsMap, socketMap, disconnectTimerMap } from "./socket-map";
import {
  ClientQuestion,
  clientQuestionSchema,
  Question,
} from "../schemas/question";
import { ImageProcessRes } from "../schemas/image";
// import { chatService } from "../services/chat";

function handleGameAction(
  data: GameMessageReq,
  socket: GameSocket,
  // wss: WebSocketServer,
) {
  const { type, payload } = data;

  // This function is responsible for the core game loop
  // It handles the timing of when the questions, answer reveal, scores,
  // etc are to be sent to the client

  // TODO: Look if this has any business in the "sockets" layer or if it should be
  // extracted to the service layer
  const gameLoop = (roomId: string) => {
    let pictionaryWord = gameService.getPictionaryWord(roomId);
    let currRoundQuestion = gameService.getRoundQuestion(roomId);
    const room = gameService.getRoomDetails(roomId);

    // The delay value is used to accommodate for the "transport-time" buffer
    // and then to do whatever the client wishes (for instance, to show an
    // interim screen)
    const roundStartDelay = room?.gameMode === "pictionary" ? 4000 : 2000;
    const roundEndDelay = 6000;
    const delay = roundStartDelay + roundEndDelay; // time in ms.

    const obj = {
      //================================= MASSIVE REWRITE FOR THIS GAMELOOP LOGIC NEEDED ================================//
      roundIntro: () => {
        const currRound = gameService.getCurrRound(roomId);
        const players = gameService.getPlayers(roomId);
        const playerIds = players.map((player) => player.id);

        if (currRoundQuestion && room?.gameMode === "trivia") {
          // This validates and then transforms the question object to a form that the client
          // expects. It strips out the "answer" and "difficulty" properties
          const parsedClientQuestion =
            clientQuestionSchema.safeParse(currRoundQuestion);

          if (parsedClientQuestion.error) {
            // TODO: Send an error message here if something happened
            return;
          }

          const startTime = Date.now() + roundStartDelay;
          // Perhaps we should consider adding a buffer period
          // that uses their ping (to be looked into in the future)
          const endTime = startTime + currRoundQuestion.timeLimit;
          gameService.setQuestionWindow(roomId, startTime, endTime);

          //========================= REFACTOR THIS TO USE THE BROADCAST ROOM FUNCTION =================================//
          playerIds.forEach((playerId) => {
            const socket = socketMap.get(playerId);
            if (!socket) return;

            socket.send(
              JSON.stringify({
                type: "roundIntro",
                payload: {
                  roundEndDelay,
                  roundStartDelay,
                  round: currRound,
                  // question: parsedClientQuestion.data,
                },
              }),
            );
          });

          return parsedClientQuestion.data;
        } else if (pictionaryWord?.word && room?.gameMode === "pictionary") {
          const startTime = Date.now() + roundStartDelay;
          const endTime = startTime + pictionaryWord.drawTime;
          gameService.setQuestionWindow(roomId, startTime, endTime);

          playerIds.forEach((playerId) => {
            const socket = socketMap.get(playerId);
            if (!socket) return;

            socket.send(
              JSON.stringify({
                type: "roundIntro",
                payload: {
                  roundEndDelay,
                  roundStartDelay,
                  round: currRound,
                  // question: parsedClientQuestion.data,
                },
              }),
            );
          });

          return pictionaryWord;
        } else {
          playerIds.forEach((playerId) => {
            const socket = socketMap.get(playerId);
            if (!socket) return;

            socket.send(
              JSON.stringify({
                type: "gameOver",
                payload: {
                  players,
                },
              }),
            );
          });
        }
      },
      roundQuestion: (question: ClientQuestion) => {
        const players = gameService.getPlayers(roomId);
        const playerIds = players.map((player) => player.id);
        playerIds.forEach((playerId) => {
          const socket = socketMap.get(playerId);
          if (!socket) return;

          // Broadcast the question to clients immediately
          socket.send(
            JSON.stringify({
              type: "roundQuestion",
              payload: {
                question,
              },
            }),
          );
        });
      },
      // This is for the pictionary drawing mode
      roundWord: (pictionaryQuestion: { drawTime: number; word: string }) => {
        const players = gameService.getPlayers(roomId);
        const playerIds = players.map((player) => player.id);
        playerIds.forEach((playerId) => {
          const socket = socketMap.get(playerId);
          if (!socket) return;

          // Broadcast the question to clients immediately
          socket.send(
            JSON.stringify({
              type: "roundWord",
              payload: {
                drawTime: pictionaryQuestion.drawTime,
                wordLength: pictionaryQuestion.word.length,
              },
            }),
          );
        });
      },
      roundOutro: () => {
        const players = gameService.getPlayers(roomId);
        const playerIds = players.map((player) => player.id);

        playerIds.forEach((playerId) => {
          const socket = socketMap.get(playerId);
          if (!socket) return;
          const updatedPlayers = gameService.getPlayers(roomId);
          // Player scores and the answer reveal are to be sent at the "end" of each round
          socket.send(
            JSON.stringify({
              type: "roundOutro",
              payload: {
                players: updatedPlayers,
                question: currRoundQuestion,
                word: pictionaryWord?.word,
              },
            }),
          );
        });

        // Update the round
        gameService.nextRound(roomId);

        // I am not too sure about mutating the currRoundQuestion variable from
        // inside here
        if (room?.gameMode === "trivia") {
          currRoundQuestion = gameService.getRoundQuestion(roomId);
        } else if (room?.gameMode === "pictionary") {
          pictionaryWord = gameService.getPictionaryWord(roomId);
        }
      },

      startRound: () => {
        // Cleanup any existing scheduled callback for this room
        const roomTimerId = timerIdsMap.get(roomId);
        if (roomTimerId) {
          clearTimeout(roomTimerId.questionId);
          clearTimeout(roomTimerId.roundEndId);
        }

        // Run the roundIntro "private" method
        const entityToSend = obj.roundIntro();
        if (!entityToSend) return;

        // After the roundStartDelay, send the questions
        const questionTimerId = setTimeout(() => {
          if (room?.gameMode === "trivia") {
            obj.roundQuestion(entityToSend as Question);
          } else if (room?.gameMode === "pictionary") {
            obj.roundWord(entityToSend as { drawTime: number; word: string });
          }
        }, roundStartDelay);

        const roundQuestionDuration =
          room?.gameMode === "trivia"
            ? currRoundQuestion!.timeLimit
            : room!.drawTime;

        // After the question timeLimit, end the round
        const roundEndTimerId = setTimeout(
          obj.roundOutro,
          roundStartDelay + roundQuestionDuration,
        );

        const nextRoundTimerId = setTimeout(
          obj.startRound,
          roundQuestionDuration + delay,
        );

        timerIdsMap.set(roomId, {
          nextRoundId: nextRoundTimerId,
          questionId: questionTimerId,
          roundEndId: roundEndTimerId,
        });
      },
      endRoundNow: () => {
        const roomTimerId = timerIdsMap.get(roomId);
        if (!roomTimerId) return;

        // End the previous round immediately, canceling any already existing callback
        clearTimeout(roomTimerId.roundEndId);
        clearTimeout(roomTimerId.nextRoundId);
        obj.roundOutro();

        // Continue with the game (this "startGame" serves as a fresh start and a continue)
        setTimeout(obj.startRound, roundEndDelay);
      },
      //===================================================================================================================//
    };

    return obj;
  };

  switch (type) {
    case "createRoom": {
      const roomCode = gameService.createGameRoom(payload);
      if (!roomCode) return;

      // Update the socket map to link the socket instance to both
      // the player Id and the roomId
      if (!socketMap.has(payload.id)) {
        socket["roomId"] = roomCode;
        socket["playerId"] = payload.id;
        socketMap.set(payload.id, socket);
      }

      // TODO: Why send two messages (login first, before the details about room members)
      // when only one can be send and everything would be batched together
      socket.send(
        JSON.stringify({
          type: "login",
          payload: {
            roomCode,
          },
        }),
      );

      // Get the room details and send the the host
      const roomDetails = gameService.getRoomDetails(roomCode);
      socket.send(
        JSON.stringify({
          type: "roomJoin",
          payload: {
            ...roomDetails,
          },
        }),
      );

      return;
    }

    case "rejoinRoom": {
      const pendingDisconnect = disconnectTimerMap.get(payload.playerId);
      if (!pendingDisconnect) {
        socket.send(JSON.stringify({ type: "rejoinFailed" }));
        return;
      }

      // Cancel the eviction timer
      clearTimeout(pendingDisconnect);
      disconnectTimerMap.delete(payload.playerId);

      // Remap the new socket to this player
      socket["playerId"] = payload.playerId;
      socketMap.set(payload.playerId, socket);

      // Look up the player's room and send the state back
      const player = gameService.getPlayer(payload.playerId);
      if (!player) return;

      const roomDetails = gameService.getRoomDetails(player.roomId);
      if (!roomDetails) return;

      socket.send(
        JSON.stringify({
          type: "login",
          payload: {
            roomCode: player.roomId,
          },
        }),
      );

      socket.send(
        JSON.stringify({
          type: "roomJoin",
          payload: {
            ...roomDetails,
          },
        }),
      );

      return;
    }

    case "joinRoom": {
      const res = gameService.joinGameRoom(payload);
      const roomDetails = gameService.getRoomDetails(payload.roomId);

      if (res.message.type === "joinRejected") {
        broadcastMessage({
          type: "single",
          socket,
          message: {
            type: "joinRejected",
            payload: {
              message: res.message.msg,
            },
          },
        });

        return;
      } else if (res.message.type === "invalidCode") {
        broadcastMessage({
          type: "single",
          socket,
          message: {
            type: "invalidCode",
            payload: {
              message: "Room does not exist",
            },
          },
        });
      }

      // Update the socket map
      if (!socketMap.has(payload.id)) {
        socket["playerId"] = payload.id;
        socketMap.set(payload.id, socket);
      }

      // Now broadcast the message to all players in the room, except the player
      // who just joined
      broadcastMessage({
        type: "multiple",
        roomId: payload.roomId,
        message: {
          type: "playerJoin",
          payload: {
            id: payload.id,
            avatarId: payload.avatarId,
            username: payload.username,
            score: 0,
          },
        },
        ignoreRecipients: [payload.id],
      });

      // Send a login message back to the client and the full room details
      if (!roomDetails) return;

      socket.send(
        JSON.stringify({
          type: "login",
          payload: {
            roomCode: payload.roomId,
          },
        }),
      );

      socket.send(
        JSON.stringify({
          type: "roomJoin",
          payload: {
            ...roomDetails,
          },
        }),
      );

      return;
    }

    case "leaveRoom": {
      const playerId = socket.playerId;
      if (!playerId) return;

      // Delete the relevant key from the socket map
      if (socketMap.has(playerId)) {
        socketMap.delete(playerId);
      }

      // Get the roomId of this player and then broadcast to the members of
      // the room still present
      const playerToExit = gameService.getPlayer(playerId);
      if (!playerToExit) return;

      gameService.removeRoomPlayer({ playerId });

      broadcastMessage({
        type: "multiple",
        roomId: playerToExit.roomId,
        message: {
          type: "playerLeave",
          payload: {
            id: payload.playerId,
          },
        },
      });

      return;
    }

    case "updateMaxPlayers": {
      const room = gameService.updateRoom(payload.roomId, {
        maxPlayers: payload.maxPlayers,
      });
      if (!room) return;

      // Broadcast this update to all memebers except the creator
      broadcastMessage({
        type: "multiple",
        roomId: payload.roomId,
        message: {
          type: "gameSetting",
          payload: {
            maxPlayers: room.maxPlayers,
            gameMode: room.gameMode,
          },
        },
        ignoreRecipients: [socket.playerId ?? ""],
      });

      return;
    }

    case "setGameMode": {
      const room = gameService.updateRoom(payload.roomId, {
        gameMode: payload.gameMode,
      });
      if (!room) return;

      // Broadcast this update to all members except the creator
      broadcastMessage({
        type: "multiple",
        roomId: payload.roomId,
        message: {
          type: "gameSetting",
          payload: {
            maxPlayers: room.maxPlayers,
            gameMode: room.gameMode,
          },
        },
        ignoreRecipients: [socket.playerId ?? ""],
      });

      return;
    }

    case "configPictionary": {
      const { roomId, ...rest } = payload;
      const room = gameService.updateRoom(roomId, rest);

      if (!room) return;

      broadcastMessage({
        type: "single",
        socket,
        message: {
          type: "pictionarySet",
          message: "Pictionary successfully configured",
        },
      });
      return;
    }

    case "updateStrokes": {
      const c = gameService.updateStrokes(payload.roomId, {
        id: payload.id,
        command: payload.command,
      });

      // TODO: Unimplemnted error message
      if (!c) return;

      broadcastMessage({
        type: "multiple",
        roomId: payload.roomId,
        message: {
          type: "stroke",
          payload: {
            ...c,
          },
        },
        ignoreRecipients: [socket.playerId ?? ""],
      });

      return;
    }

    case "clearCanvas": {
      const room = gameService.updateRoom(payload.roomId, {
        commandGroups: [],
      });
      if (!room) return;

      broadcastMessage({
        type: "multiple",
        roomId: payload.roomId,
        message: {
          type: "clearCanvas",
          payload: {
            roomId: payload.roomId,
          },
        },
        ignoreRecipients: [socket.playerId ?? ""],
      });

      return;
    }

    case "createQuestions": {
      const roomId = payload.roomId;
      gameService.createQuiz(roomId, payload.questions);

      broadcastMessage({
        type: "single",
        socket,
        message: {
          type: "questionsCreated",
          message: "Questions successfully created",
        },
      });

      return;
    }

    // Ideally, there are meant to be two modes. There is the automatic mode
    // and then the manual mode. In the automatic mode, the whole game play
    // (the automatic switching of the rounds) is done without input from the
    // game host.
    case "startGame": {
      const roomId = payload.roomId;

      // game loop begins, ending only when we have reached the end of the questions
      // and the roundDuration variable has been reset to 0.
      const gameplay = gameLoop(roomId);
      gameplay.startRound();
      return;
    }

    case "submitAnswer": {
      const roomId = payload.roomId;

      const gradeResponse = gameService.gradeAnswer({ ...payload });
      if (!gradeResponse) return;

      const { isCorrect, player: correctAnswerPlayer } = gradeResponse;
      const players = gameService.getPlayers(roomId);

      // Send the answer status back to the user
      socket.send(
        JSON.stringify({
          type: "answerGrade",
          payload: {
            isCorrect,
          },
        }),
      );

      if (isCorrect) {
        // Broadcast to all members that this user has answered the question correctly
        players.forEach((player) => {
          const s = socketMap.get(player.id);
          if (!s) return;

          const messageBodyBank = [
            "nailed it",
            "got it right!",
            "aced it!",
            "got the answer!",
          ];
          const message = `${correctAnswerPlayer.username} ${messageBodyBank[Math.floor(Math.random() * messageBodyBank.length)]}`;

          s.send(
            JSON.stringify({
              type: "chatMessage",
              payload: {
                type: "correctGuess",
                msg: message,
              },
            }),
          );
        });
      }

      if (gameService.allRoomPlayersAnswered(roomId)) {
        gameLoop(roomId).endRoundNow();
      }

      return;
    }

    case "startImageReveal": {
      const revealCallback = (data: DistributiveOmit<ImageProcessRes, "status">) => {
        broadcastMessage({
          type: "multiple",
          roomId: payload.roomId,
          message: {
            type: "imageReveal",
            payload: {
              data,
            },
          },
        });
      };

      gameService.getProcessedImage(payload.roomId, revealCallback);
      return;
    }

    default:
      socket.send(
        JSON.stringify({ type: "error", payload: "Unknown event type" }),
      );
  }
}

// Helper function that handles broadcasting messages to the room
export function broadcastMessage(arg: MessageBroadcast) {
  const stringifiedMessage = JSON.stringify(arg.message);

  if (arg.type === "single") {
    arg.socket.send(stringifiedMessage);
  } else if (arg.type === "multiple") {
    // Get the ids of the recipients in the room to send the
    // message to, and ignore any specified recipients
    const ignoredRecipients = arg.ignoreRecipients ?? [];

    const concernedPlayerIds = gameService
      .getPlayers(arg.roomId)
      .map((player) => player.id)
      .filter((playerId) => !ignoredRecipients.includes(playerId));

    concernedPlayerIds.forEach((id) => {
      const s = socketMap.get(id);
      if (!s) return;

      s.send(stringifiedMessage);
    });
  }
}

type BaseMessageBroadcast = {
  message: GameMessageRes;
};

type SingleMessageBroadcast = BaseMessageBroadcast & {
  type: "single";
  socket: GameSocket;
};

type MultipleMessageBroadcast = BaseMessageBroadcast & {
  roomId: string;
  type: "multiple";
  ignoreRecipients?: string[];
};

type MessageBroadcast = SingleMessageBroadcast | MultipleMessageBroadcast;

export { handleGameAction };
