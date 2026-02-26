import AvatarPicker from "./components/avatar-picker";

export default function Home() {
  return (
    <div className="flex flex-col w-full items-center text-text-primary text-4xl font-ps2p space-y-6">
      <header>
        <h1 className="text-center animate-jitter">Freud</h1>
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
          className="px-2 py-1 light-pixel-border bg-white outline-0 text-base xl:text-xl flex-1 text-black"
          placeholder="Enter your username..."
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
