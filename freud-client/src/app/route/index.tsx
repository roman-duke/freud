import Home from "../../features/home";
import GameRoom from "../../features/game-room";
import { usePesudoRoute } from "../context/pseudo-route-context";

function Route() {
  const { route } = usePesudoRoute();

  switch (route) {
    case "home":
      return <Home />;
    case "gameRoom":
      return <GameRoom />;
  }
}

export default Route;
