import { WebSocketServer } from "ws";
import { GameMessage, GameSocket } from "../schemas/socket";
import { gameService } from "../services/game";
import { timerIdsMap, socketMap } from "./socket-map";
import { ClientQuestion, clientQuestionSchema } from "../schemas/question";
// import { chatService } from "../services/chat";

async function handleGameAction(
  data: GameMessage,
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
    // The delay value is used to accommodate for the "transport-time" buffer
    // and then to do whatever the client wishes (for instance, to show an
    // interim screen)
    const roundStartDelay = 2000;
    const roundEndDelay = 6000;
    const delay = roundStartDelay + roundEndDelay; // time in ms.

    let currRoundQuestion = gameService.getRoundQuestion(roomId);

    const obj = {
      roundIntro: () => {
        const currRound = gameService.getCurrRound(roomId);
        const players = gameService.getPlayers(roomId);
        const playerIds = players.map((player) => player.id);

        if (currRoundQuestion) {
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
              },
            }),
          );
        });

        // Update the round
        gameService.nextRound(roomId);

        // I am not too sure about mutating the currRoundQuestion variable from
        // inside here
        currRoundQuestion = gameService.getRoundQuestion(roomId);
      },

      startRound: () => {
        // Cleanup any existing scheduled callback for this room
        const roomTimerId = timerIdsMap.get(roomId);
        if (roomTimerId) {
          clearTimeout(roomTimerId.questionId);
          clearTimeout(roomTimerId.roundEndId);
        }

        // Run the roundIntro "private" method
        const questionToSend = obj.roundIntro();
        if (!questionToSend) return false;

        // After the roundStartDelay, send the questions
        const questionTimerId = setTimeout(
          () => obj.roundQuestion(questionToSend),
          roundStartDelay,
        );

        // After the question timeLimit, end the round
        const roundEndTimerId = setTimeout(
          obj.roundOutro,
          roundStartDelay + currRoundQuestion!.timeLimit,
        );

        timerIdsMap.set(roomId, {
          ...roomTimerId,
          questionId: questionTimerId,
          roundEndId: roundEndTimerId,
        });

        return true;
      },
      endRoundNow: () => {
        const roomTimerId = timerIdsMap.get(roomId);
        if (!roomTimerId) return;

        // End the previous round immediately, canceling any already existing callback
        clearTimeout(roomTimerId.roundEndId);
        clearTimeout(roomTimerId.nextRoundId);
        obj.roundOutro();

        // Continue with the game (this startGame serves as a fresh start and a continue)
        obj.startGame();
      },
      startGame: () => {
        // Begin the first round immediately, then schedule the callback to begin the loop
        const r = obj.startRound();

        // If no new round is available (the absence of a question, then no need to schedule
        // a call)
        if (r) {
          const timerId = setTimeout(() => {
            obj.startGame;
          }, currRoundQuestion!.timeLimit + delay);

          timerIdsMap.set(roomId, { nextRoundId: timerId });
        }
      },
    };

    return obj;
  };

  switch (type) {
    case "createRoom": {
      const creationMessage = gameService.createGameRoom(payload);
      if (!creationMessage) return;

      // Update the socket map to link the socket instance to the player Id
      if (!socketMap.has(payload.id)) {
        socket["playerId"] = payload.id;
        socketMap.set(payload.id, socket);
      }

      // TODO: Why send two messages (login first, before the details about room members)
      // when only one can be send and everything would be batched together
      socket.send(
        JSON.stringify({
          type: "login",
          payload: {
            roomCode: creationMessage.roomCode,
          },
        }),
      );

      socket.send(
        JSON.stringify({
          type: "roomJoin",
          payload: {
            ...creationMessage,
          },
        }),
      );

      return;
    }

    case "joinRoom": {
      const res = gameService.joinGameRoom(payload);
      const roomDetails = gameService.getRoomDetails(payload.roomId);

      if (res.message.type === "joinRejected") {
        socket.send(
          JSON.stringify({
            type: "joinRejected",
            payload: {
              message: res.message.reason,
            },
          }),
        );

        return;
      }

      // Update the socket map
      if (!socketMap.has(payload.id)) {
        socket["playerId"] = payload.id;
        socketMap.set(payload.id, socket);
      }

      // Now broadcast the message to all players in the room, except the player
      // who just joined
      res.playerIds.forEach((id) => {
        const socket = socketMap.get(id);
        if (!socket || id === payload.id) return;

        socket.send(
          JSON.stringify({
            type: "playerJoin",
            payload: {
              id: payload.id,
              avatarId: payload.avatarId,
              username: payload.username,
            },
          }),
        );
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

      const roomLeaveRes = gameService.removeRoomPlayer({ playerId });

      if (!roomLeaveRes) return;

      roomLeaveRes.playerIds.forEach((id) => {
        const socket = socketMap.get(id);
        if (!socket) return;

        socket.send(
          JSON.stringify({
            type: "playerLeave",
            payload: {
              id: payload.playerId,
            },
          }),
        );
      });

      return;
    }

    case "updateMaxPlayers": {
      gameService.updateMaxPlayers(payload.roomId, payload.maxPlayers);

      // Broadcast this update to all memebers except the creator
      const playerIds = gameService
        .getPlayers(payload.roomId)
        .map((player) => player.id);

      playerIds.forEach((id) => {
        const s = socketMap.get(id);
        if (!s) return;

        // This ignores the creator (the socket where the request came from)
        if (socket.playerId === id) {
          return;
        }

        s.send(
          JSON.stringify({
            type: "gameSetting",
            payload: { maxPlayers: payload.maxPlayers },
          }),
        );
      });

      return;
    }

    case "createQuestions": {
      const roomId = payload.roomId;
      gameService.createQuiz(roomId, payload.questions);

      socket.send(
        JSON.stringify({
          type: "questionsCreated",
          message: "Questions successfully created!",
        }),
      );

      console.log("Questions created!");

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
      gameplay.startGame();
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
        // const roomTimerId = roomTimerIdMap.get(roomId);
        // if (!roomTimerId) {
        //   // TODO: throw an error if the roomTimerId does not exist
        //   return;
        // }

        gameLoop(roomId).endRoundNow();
      }

      return;
    }

    default:
      socket.send(
        JSON.stringify({ type: "error", payload: "Unknown event type" }),
      );
  }
}

export { handleGameAction };
