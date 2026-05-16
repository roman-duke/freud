import { images } from "@/lib";
import { usernameShortener } from "@/utils";

export function Player({
  isHost,
  isMyself,
  username,
  avatarIdx,
  score,
  hostParticipating,
}: {
  isHost: boolean;
  isMyself: boolean;
  username: string;
  avatarIdx: number;
  score: number;
  hostParticipating: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-x-3 bg-surface-2 px-2 md:px-3 py-1 md:py-1 pixel-border ${isMyself ? "text-cyan-600" : ""}`}
    >
      <span>#1</span>

      <div className="flex flex-col flex-1">
        <span className="text-sm md:text-base leading-3">
          {usernameShortener(username)} {isMyself && " (You)"}
        </span>
        <span
          className={`text-sm md:text-base leading-3 ${isHost ? "text-amber-500" : ""}`}
        >
          {isHost
            ? hostParticipating
              ? `Room Host · ${score} pts`
              : "Room Host"
            : `${score} points`}
        </span>
      </div>

      <img
        src={images[avatarIdx]}
        className="size-8 md:size-11 animate-jitter"
      />
    </div>
  );
}
