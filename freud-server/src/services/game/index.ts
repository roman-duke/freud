import { CreateHost, CreatePlayer } from "../../schemas/player";
import * as GameState from "../../state";
import { chatService } from "../chat";

export const gameService = {
  createGameRoom: (payload: CreateHost) => {
    console.log(GameState.players);

    if (GameState.getPlayer(payload.id)) {
      // Host already exists
      return {
        newMessage: {
          type: "ack",
          playerId: payload.id,
        },
      };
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

    // At this point, we should broadcast a message to the host telling
    // them the roomId and urging them to invite their friends to the room
    const newMessage = {
      type: "roomOwner",
      msg: `${host.username} is now the room owner!`,
    };

    chatService.postMessage({
      roomId,
      type: "roomOwner",
      message: newMessage.msg,
    });

    return { newMessage, code: roomId };
  },
  joinGameRoom: (payload: CreatePlayer) => {
    // For now, there isn't actually any room joining going on.
    // New players are just pushed to the players array. The discriminant
    // for players in different rooms is the roomId that exists on each player.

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

    // // Get all the playerIds in the current room
    // const playerIds = GameState.getPlayers(newPlayer.roomId).map(
    //   (player) => player.id,
    // );

    // return {
    //   playerIds,
    //   message: newMessage,
    // };
  },
  removeRoomPlayer: (payload: { playerId: string }) => {
    const { playerId } = payload;

    // Get the room that this player belongs to
    const player = GameState.getPlayer(playerId);
    if (!player) return;

    // TODO: If the actual host leaves the room, just set system
    // to be the new host.

    console.log("I am here bro");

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

  // gradeAnswer: () => {},
};
