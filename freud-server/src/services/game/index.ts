import { CreateHost, CreatePlayer } from "../../schemas/player";
import { Question } from "../../schemas/question";
import * as GameState from "../../state";
import { chatService } from "../chat";

export const gameService = {
  createGameRoom: (payload: CreateHost) => {
    console.log(GameState.players);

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

    const newRoomDetails = {
      host: payload.id,
      roomCode: roomId,
      users: [
        {
          id: payload.id,
          avatarId: payload.avatarId,
          username: payload.username,
        },
      ],
      round: 0,
    };

    return newRoomDetails;
  },
  joinGameRoom: (payload: CreatePlayer) => {
    // For now, there isn't actually any room joining going on.
    // New players are just pushed to the players array. The discriminant
    // for players in different rooms is the roomId that exists on each player.

    // Add players only if the room is not full
    const room = GameState.getRoom(payload.roomId);
    const currPlayersIds = GameState.getPlayers(payload.roomId).map(
      (player) => player.id,
    );

    if (currPlayersIds.length === room?.maxPlayers) {
      const failedJoinMessage = {
        playerIds: currPlayersIds,
        message: {
          type: "joinRejected",
          reason: "ROOM_FULL",
        },
      };

      return failedJoinMessage;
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
    }));

    const room = GameState.getRoom(roomId);
    if (!room) return;

    const roomDetails = {
      host: room.host,
      roomCode: roomId,
      round: room.round,
      users: roomPlayers,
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

    console.log(GameState.getPlayers(player.roomId));

    const newMessage = {
      msg: `${player.username} left the room.`,
      type: "leftRoom",
    };

    return chatService.postMessage({
      roomId: player.roomId,
      type: "leftRoom",
      message: newMessage.msg,
    });

    // return {
    //   playerIds,
    //   message: newMessage,
    // };
  },
  updateMaxPlayers: (roomId: string, maxPlayers: number) => {
    GameState.updateRoom({ id: roomId, maxPlayers });
  },
  createQuiz: (roomId: string, questions: Question[]) => {
    GameState.addQuestions(questions, roomId);
  },
  getCurrRound: (roomId: string) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    return room.round;
  },
  getRoundQuestion: (roomId: string) => {
    const room = GameState.getRoom(roomId);

    const currRound = room?.round;
    if (!currRound) return;

    return GameState.getQuestion(currRound, roomId);
  },
  nextRound: (roomId: string) => {
    const room = GameState.getRoom(roomId);
    if (!room) return;

    GameState.updateRoom({ id: roomId, round: ++room.round });
  },
  getPlayers: (roomId: string) => {
    return GameState.getPlayers(roomId);
  },

  // gradeAnswer: () => {},
};
