import AvatarPicker from "./components/avatar-picker";
import { images as sprites } from "../../lib";

export default function Home() {
  return (
    <div className="flex flex-col w-full items-center text-text-primary text-4xl font-ps2p space-y-6">
      <header className="space-y-2">
        <h1 className="text-center animate-jitter">Freud</h1>

        <div className="flex items-center gap-3.5">
          {/* TODO: Update this so that the sprites don't have a uniform jitter */}
          {[
            sprites[6],
            sprites[20],
            sprites[13],
            sprites[46],
            sprites[19],
            sprites[8],
          ].map((imageUrl, idx) => (
            <img
              key={idx}
              src={imageUrl}
              className="animate-jitter size-10 md:size-12"
            />
          ))}
        </div>
      </header>

      <Menu />
    </div>
  );
}

function Menu() {
  return (
    <div className="pixelated-border font-vt p-4 space-y-6 w-[80%] max-w-120">
      <div className="flex justify-between gap-1.5 mt-1">
        {/* <input className="px-2 border-accent border-2 light-pixel-border bg-white outline-0 text-base xl:text-xl flex-1 text-black" /> */}
        <input
          type="text"
          maxLength={21}
          autoComplete="off"
          spellCheck={false}
          placeholder="Enter your username..."
          className="px-2 py-1 light-pixel-border bg-white outline-0 text-base xl:text-xl flex-1 text-black"
        />
      </div>

      <AvatarPicker />

      <div className="flex flex-col text-xl gap-y-5 mb-1">
        <button className="cursor-pointer bg-accent hover:bg-accent/80 font-semibold pixelated-border">
          Play!
        </button>
        <button className="cursor-pointer bg-surface hover:bg-surface/80 brightness-150 pixelated-border">
          Create Private Room
        </button>
      </div>
    </div>
  );
}

// function Instructions() {
//   return (
//     <div>

//     </div>
//   )
// }
