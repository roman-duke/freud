import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { Player } from "./player";

export function PlayersList() {
  const { myself, hostId, roomPlayers } = usePlayers();
  const { gameCategory } = useRoom();

  return (
    <div className="[grid-area:players] flex flex-col gap-y-0.5 md:gap-y-2 players-list overflow-y-scroll hide-native-scrollbar">
      {roomPlayers.map((player) => (
        <Player
          key={player.id}
          isMyself={player.id === myself?.id}
          username={player.username}
          avatarIdx={player.avatarId}
          score={player.score ?? 0}
          isHost={hostId === player.id}
          hostParticipating={gameCategory === "general"}
        />
      ))}
    </div>
  );
}
