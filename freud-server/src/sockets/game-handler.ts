import {
  DistributiveOmit,
  GameMessageReq,
  GameMessageRes,
  GameSocket,
} from "../schemas/socket";
import { gameService } from "../services/game";
import { socketMap, disconnectTimerMap } from "./socket-map";
import { ImageProcessRes } from "../schemas/image";
import { chatService } from "../services/chat";
// import { chatService } from "../services/chat";

async function handleGameAction(data: GameMessageReq, socket: GameSocket) {
  const { type, payload } = data;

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

        return;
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
            answered: false,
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

      gameService.removeRoomPlayer(playerId);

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
          type: "roomSetting",
          payload: {
            maxPlayers: room.maxPlayers,
          },
        },
        ignoreRecipients: [socket.playerId ?? ""],
      });

      return;
    }

    case "setGameMode": {
      const room = gameService.updateRoom(payload.roomId, {
        gameMode: payload.gameMode,
        gameCategory: payload.gameCategory,
        gameFormat: payload.gameFormat,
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
            gameFormat: room.gameFormat,
            gameCategory: room.gameCategory,
          },
        },
        ignoreRecipients: [socket.playerId ?? ""],
      });

      return;
    }

    case "configPictionary": {
      const { roomId } = payload;

      // Branch on category: personal stores the host's words; general stores
      // the cycle count (system supplies words per turn via the word bank).
      const room =
        payload.category === "personal"
          ? gameService.updateRoom(roomId, {
              drawTime: payload.drawTime,
              customWords: payload.customWords,
            })
          : gameService.updateRoom(roomId, {
              drawTime: payload.drawTime,
              targetCycles: payload.targetCycles,
            });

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

    case "configGeneralTrivia": {
      const { roomId, categories, totalQuestions, formats, difficulty } =
        payload;

      const result = await gameService.loadGeneralTrivia(
        roomId,
        categories,
        totalQuestions,
        formats,
        difficulty,
      );

      if (!result.ok) {
        broadcastMessage({
          type: "single",
          socket,
          message: {
            type: "triviaConfigError",
            payload: {
              message:
                result.reason === "empty"
                  ? "No questions match that selection. Try more categories, formats, or difficulties."
                  : "Something went wrong creating the trivia. Please try again.",
            },
          },
        });
        return;
      }

      broadcastMessage({
        type: "single",
        socket,
        message: {
          type: "questionsCreated",
          message: "General trivia created successfully",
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
      gameService.updateRoom(roomId, { gameCategory: "personal" });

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

      // TODO: Refactor this code later. Plan is to extract some of this into
      // the service layer and leave only transport-related code as is.
      gameService.getPlayers(roomId).forEach((p) => {
        const pendingTimer = disconnectTimerMap.get(p.id);
        if (!pendingTimer) return;

        clearTimeout(pendingTimer);
        disconnectTimerMap.delete(p.id);
        socketMap.delete(p.id);
        gameService.removeRoomPlayer(p.id);

        broadcastMessage({
          type: "multiple",
          roomId,
          message: {
            type: "playerLeave",
            payload: { id: p.id },
          },
        });
      });

      const broadcastCallback = (
        d: GameMessageRes,
        audience: Audience = { kind: "all" },
      ) => {
        switch (audience.kind) {
          case "only":
            const s = socketMap.get(audience.playerId);
            if (s) broadcastMessage({ type: "single", socket: s, message: d });
            return;
          case "exclude":
            broadcastMessage({
              type: "multiple",
              roomId,
              message: d,
              ignoreRecipients: audience.playerIds,
            });
            return;
          case "all":
            broadcastMessage({
              type: "multiple",
              roomId,
              message: d,
              ignoreRecipients: [],
            });
            return;
        }
      };

      await gameService.startGame(
        roomId,
        socket.playerId ?? "",
        broadcastCallback,
      );
      return;
    }

    case "submitAnswer": {
      const roomId = payload.roomId;

      const gradeResponse = gameService.gradeAnswer({ ...payload });
      if (!gradeResponse) return;

      const { isCorrect, player } = gradeResponse;

      // Send the answer status back to the user
      broadcastMessage({
        type: "single",
        socket,
        message: {
          type: "answerGrade",
          payload: {
            isCorrect,
          },
        },
      });

      if (isCorrect) {
        // Broadcast to all members that this user has answered the question correctly
        broadcastMessage({
          type: "multiple",
          roomId,
          message: {
            type: "chatMessage",
            payload: {
              type: "correctGuess",
              // @ts-ignore
              msg: chatService.correctGuessMessage(player.username),
            },
          },
        });
      }

      return;
    }

    case "resetRoom": {
      const players = gameService.resetRoom(payload.roomId);

      broadcastMessage({
        type: "multiple",
        roomId: payload.roomId,
        message: {
          type: "roomReset",
          payload: {
            players: players.map((p) => {
              const { roomId, role, ...reducedP } = p;
              return { ...reducedP };
            }),
          },
        },
      });

      return;
    }

    case "requestRoundState": {
      // A late joiner has mounted into an active room and wants the in-flight
      // question.
      const roundState = gameService.getResyncQuestion(payload.roomId);
      if (!roundState) return;

      broadcastMessage({
        type: "single",
        socket,
        message: {
          type: "roundQuestion",
          payload: {
            question: roundState.question,
            remainingMs: roundState.remainingMs,
          },
        },
      });

      // For a reveal question, follow up with the frame the room is currently
      // showing so the joiner isn't staring at an empty media box until the
      // next live frame lands. Reuses the same imageReveal message the client
      // already consumes mid-stream.
      if (roundState.revealFrame) {
        broadcastMessage({
          type: "single",
          socket,
          message: {
            type: "imageReveal",
            payload: {
              data: roundState.revealFrame,
            },
          },
        });
      }

      return;
    }

    case "startImageReveal": {
      const revealCallback = (
        data: DistributiveOmit<ImageProcessRes, "status">,
      ) => {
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

      gameService.revealProcessedImage(payload.roomId, revealCallback);
      return;
    }

    default:
      socket.send(
        JSON.stringify({ type: "error", payload: "Unknown event type" }),
      );
  }
}

type Audience =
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
    };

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
