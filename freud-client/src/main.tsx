import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

// Dynamic imports → each "brand" becomes its own chunk
const App = lazy(() => import("./app/App.tsx"));
const Linarov = lazy(() => import("./features/linarov"));

// One bundle serves every brand; branch on the hostname's brand label so each
// domain mounts only its own tree.
const host = window.location.hostname.replace(/^www\./, "").split(".")[0];

const renderApplication = (host: string) => {
  switch (host) {
    case "linarov":
      return <Linarov />;
    case "trieveal":
      return <div>This is the Image Reveal bit!</div>;
    case "playfreud":
      return <App />;
    default:
      return <App />;
  }
};

function LoadingSplash() {
  return (
    <div className="dark flex h-svh w-full items-center justify-center bg-background">
      <img
        src="/freud-logo.png"
        alt="Loading…"
        className="size-24"
        style={{
          animation:
            "logo-float 2.2s ease-in-out infinite, logo-glow 2.2s ease-in-out infinite",
        }}
      />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={<LoadingSplash />}>{renderApplication(host)}</Suspense>
  </StrictMode>,
);
