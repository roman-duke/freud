import { CreateHost, CreatePlayer } from "../../schemas/player";
import * as GameState from "../../state";
import { randomUUID as uuidv4 } from "crypto";

export const gameService = {
  createGameRoom: (payload: CreateHost) => {
    // First, create a new game room
    const roomId = GameState.createRoom();

    // Push player to the players state, then update the room host afterwards
    const playerId = uuidv4();

    const host = {
      roomId,
      id: playerId,
      score: 0,
      ...payload,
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
    // At this point, we should broadcast a message to the host telling
    // him the roomId and urging him to invite his friends to the room
  },
  joinGameRoom: (payload: CreatePlayer) => {
    // For now, there isn't actually any room joining going on.
    // New players are just pushed to the players array. The discriminant
    // for players in different rooms is the roomId that exists on each player.

    const playerId = uuidv4();

    const newPlayer = {
      id: playerId,
      score: 0,
      ...payload
    };

    GameState.addPlayer(newPlayer);
    return newPlayer;

    // TODO: Message should ideally be broadcast to the player who just joined
    // the room. The message should also be broadcast to all the other room members
    // just so that they are aware
  },

  // gradeAnswer: () => {},
};
