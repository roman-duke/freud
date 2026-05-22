import { images } from "@/lib";
import { usernameShortener } from "@/utils";
import type { RefObject } from "react";

export function Player({
  ref,
  isHost,
  isMyself,
  username,
  avatarIdx,
  score,
  hostParticipating,
  chatMessage,
}: {
  ref: RefObject<HTMLDivElement | null>
  isHost: boolean;
  isMyself: boolean;
  username: string;
  avatarIdx: number;
  score: number;
  hostParticipating: boolean;
  chatMessage?: string;
}) {

  return (
    <div
      ref={ref}
      className={`relative flex items-center justify-between gap-x-3 bg-surface-2 px-2 md:px-3 py-1 md:py-1 pixel-border ${isMyself ? "text-cyan-600" : ""}`}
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

      {/* {chatMessage && (
        <div className="z-10 player-chat-bubble absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-surface text-surface-2 px-2 py-1 border border-surface-2/30 whitespace-nowrap pointer-events-none text-sm">
          <div className="absolute right-full top-1/2 -translate-y-1/2 border-[6px] border-transparent border-r-surface" />
          {chatMessage.length > 20 ? `${chatMessage.slice(0, 20)}...` : chatMessage}
        </div>
      )} */}
    </div>
  );
}
