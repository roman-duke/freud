import Next from "@/assets/icons/next.png";
import { useNavigation } from "@/hooks/prev-route";

export default function PlayMenu() {
 const { goBack, goTo } = useNavigation();

  return (
    <div className="pixelated-border font-vt p-6 space-y-5 mt-5 w-[80%] max-w-110 text-center">
      <button
        onClick={() => goTo("quickPlay")}
        className="flex items-center justify-between w-full text-xl px-4 py-2 bg-surface hover:bg-surface/80 brightness-150 text-surface-2 shadow-[4px_4px_0px_black] cursor-pointer"
      >
        <div className="flex flex-col items-start leading-tight">
          <span className="text-xl">Quick Play</span>
          <span className="text-base text-text-secondary">
            Jump into a public room
          </span>
        </div>
        <img src={Next} className="size-5" />
      </button>

      <button
        onClick={() => goTo("joinRoom")}
        className="flex items-center justify-between w-full text-xl px-4 py-2 bg-accent hover:bg-accent/80 shadow-[4px_4px_0px_black] cursor-pointer"
      >
        <div className="flex flex-col items-start leading-tight">
          <span className="text-xl">Join Room</span>
          <span className="text-base">
            Enter a room code to join
          </span>
        </div>
        <img src={Next} className="size-5 arrow-filter" />
      </button>

      <button
        onClick={() => goBack()}
        className="font-vt text-xl text-surface-2/80 cursor-pointer"
      >
        Back
      </button>
    </div>
  );
}
