import { usePlayers } from "@/app/context/player-context";
import { Player } from "./player";

export function PlayersList() {
  const { playerId, hostId, roomPlayers } = usePlayers();

  return (
    <div className="[grid-area:players] flex flex-col gap-y-0.5 md:gap-y-2 players-list overflow-y-scroll">
      {roomPlayers.map((player) => (
        <Player
          key={player.id}
          isMyself={player.id === playerId}
          username={player.username}
          avatarIdx={player.avatarId}
          score={player.score ?? 0}
          isHost={hostId === player.id}
        />
      ))}
    </div>
  );
}
