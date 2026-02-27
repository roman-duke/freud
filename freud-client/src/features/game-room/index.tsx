import Clock from "../../assets/icons/clock.png";
import { images } from "../../lib";

export default function GameRoom() {
  return (
    <div className="game-room w-[90%] max-w-315 gap-y-3">
      <Header />
      <GameStatus />
      <PlayersList />
      <MainArea />
      <ChatArea />
    </div>
  );
}

function Header() {
  return (
    <div className="[grid-area:header]">
      <h1 className="text-white text-3xl md:text-6xl leading-10">Freud</h1>
    </div>
  );
}

function GameStatus() {
  return (
    <div className="relative [grid-area:status] flex justify-between items-center bg-surface-2 light-pixel-border md:pixelated-border px-2.5">
      <div className="flex flex-col md:flex-row md:gap-2 items-center">
        {/* Timer */}
        <Timer />

        <h2 className="md:text-xl">Friend or Fraud?</h2>
      </div>

      {/* Room status */}
      <span className="absolute left-1/2 -translate-x-1/2 text-lg md:text-2xl uppercase text-text-secondary">
        Waiting
      </span>

      {/* Settings (but this is currently dummy for now) */}
    </div>
  );
}

function Timer() {
  return (
    <div className="relative flex justify-center items-center">
      <img src={Clock} className="size-10 animate-jitter" />

      <div className="text-center absolute size-6.5 translate-x-px translate-y-px rounded-full bg-white">
        15
      </div>
    </div>
  );
}

function PlayersList() {
  return (
    <div className="[grid-area:players] flex flex-col gap-y-2 w-50">
      <Player />
      <Player />
      <Player />
      <Player />
    </div>
  );
}

function Player() {
  return (
    <div className="flex gap-x-3 bg-surface-2 px-3 py-2">
      <span>#1</span>

      <div className="flex flex-col leading-tight">
        <span className="text-">Lebron James</span>
        <span>0 points</span>
      </div>

      <img src={images[4]} className="size-11 animate-jitter" />
    </div>
  );
}

function MainArea() {
  return <div className="[grid-area:canvas] h-112.5"></div>;
}

function ChatArea() {
  return <div className="[grid-area:chat] w-75 bg-surface-2"></div>;
}
