import { usePesudoRoute } from "@/app/context/pseudo-route-context";

function useNavigation() {
  const { route, setRoute } = usePesudoRoute();

  const back = () => {
    switch (route) {
      case "play":
        setRoute("home");
        return;
      // case "joinRoom":
      // case "quickPlay":
      //   setRoute("play");
      //   return;
      default:
        setRoute("home");
        return;
    }
  };

  const next = (route: "quickPlay" | "joinRoom") => {
    setRoute(route);
  }

  return { goBack: back, goTo: next };
}

export { useNavigation };
