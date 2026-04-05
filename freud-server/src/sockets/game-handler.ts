import { WebSocketServer } from "ws";
import { GameMessage, GameSocket } from "../schemas/socket";
import { gameService } from "../services/game";
import { socketMap } from "./socket-map";
import { clientQuestionSchema } from "../schemas/question";
// import { chatService } from "../services/chat";

async function handleGameAction(
  data: GameMessage,
  socket: GameSocket,
  // wss: WebSocketServer,
) {
  const { type, payload } = data;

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
      console.log(payload.maxPlayers);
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

      return;
    }

    // Ideally, there are meant to be two modes. There is the automatic mode
    // and then the manual mode. In the automatic mode, the whole game play
    // (the automatic switching of the rounds) is done without input from the
    // game host.
    case "startRound": {
      const roomId = payload.roomId;
      // This handles the timing of when the questions are to be
      // sent to the client
      let roundDuration = 0;

      // The delay value is used to accommodate for the "transport-time" buffer
      // and then to do whatever the client wishes (for instance, to show an
      // interim screen)
      let delay = 6000; // time in ms.

      // This function is responsible for getting and broadcasting the question of the
      // current round to the participants in the room
      // TODO: Look if this has any business in the "sockets" layer or if it should be
      // extracted to the service layer
      const gameRoundHandler = () => {
        const players = gameService.getPlayers(roomId);
        const playerIds = players.map((player) => player.id);

        const currRound = gameService.getCurrRound(roomId);
        const currRoundQuestion = gameService.getRoundQuestion(roomId);

        if (currRoundQuestion) {
          // This validates and then transforms the question object to a form that the client
          // expects. It strips out the "answer" and "difficulty" properties
          const parsedClientQuestion =
            clientQuestionSchema.safeParse(currRoundQuestion);

          if (parsedClientQuestion.error) {
            // TODO: Send an error message here if something happened
            return;
          }

          const startTime = Date.now() + 3000;
          // Perhaps we should consider adding a buffer period
          // that uses their ping (to be looked into in the future)
          const endTime = startTime + currRoundQuestion.timeLimit;
          gameService.setQuestionWindow(roomId, startTime, endTime);

          playerIds.forEach((playerId) => {
            const socket = socketMap.get(playerId);
            if (!socket) return;

            // Broadcast the question to clients immediately
            socket.send(
              JSON.stringify({
                type: "roundStart",
                payload: {
                  delay,
                  round: currRound,
                  question: parsedClientQuestion.data,
                },
              }),
            );
          });

          // Update the new roundDuration that is to be used to schedule the settimeout
          roundDuration = currRoundQuestion.timeLimit + delay;

          // Broadcast the updated scores and reveal the answer at the end of the round
          const scheduledTime = endTime - startTime;

          setTimeout(() => {
            // This is very weird. The reason for getting the list of players again is that
            // from the time that elapsed in the execution of the synchronous code in the parent
            // function to this point, the player objects might have been mutated (to update the scores)
            const players = gameService.getPlayers(roomId);

            playerIds.forEach((playerId) => {
              const socket = socketMap.get(playerId);
              if (!socket) return;

              // Broadcast the updated scores to clients immediately
              socket.send(
                JSON.stringify({
                  type: "roundOver",
                  payload: {
                    players,
                  },
                }),
              );
            });
          }, scheduledTime);

          // Update the round
          gameService.nextRound(roomId);
        } else {
          roundDuration = -1;
          playerIds.forEach((playerId) => {
            const socket = socketMap.get(playerId);
            if (!socket) return;

            socket.send(
              JSON.stringify({
                type: "gameOver",
                payload: {
                  users: players,
                },
              }),
            );
          });
        }
      };

      // game loop begins, ending only when we have reached the end of the questions
      // and the roundDuration variable has been reset to 0.
      const gameLoop = () => {
        gameRoundHandler();

        if (roundDuration === -1) {
          return;
        }

        setTimeout(gameLoop, roundDuration);
      };

      gameLoop();

      return;
    }

    case "submitAnswer": {
      const isCorrect = gameService.gradeAnswer({ ...payload });
      const players = gameService.getPlayers(payload.roomId);

      // Send the answer status back to the user
      socket.send(
        JSON.stringify({
          type: "answerGrade",
          payload: {
            isCorrect,
          },
        }),
      );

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
        const message = `${player.username} ${Math.floor(Math.random() * messageBodyBank.length)}`;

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

      return;
    }

    default:
      socket.send(
        JSON.stringify({ type: "error", payload: "Unknown event type" }),
      );
  }
}

export { handleGameAction };
