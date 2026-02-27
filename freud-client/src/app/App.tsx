import { useEffect } from "react";
import Home from "../features/home";
import GameRoom from "../features/game-room";

function App() {
  useEffect(() => {
    let seed = 1;
    const turbulenceElem = document.getElementById("turb") as SVGFETurbulenceElement | null;

    if (!turbulenceElem) return;

    const intervalId = setInterval(() => {
      seed = (seed % 8) + 1;
      turbulenceElem.setAttribute('seed', seed.toString())
    }, 200);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  // return <Home />;
  return <GameRoom />;
}

export default App;
