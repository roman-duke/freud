import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

// Dynamic imports → each "brand" becomes its own chunk
const App = lazy(() => import("./app/App.tsx"));
const Linarov = lazy(() => import("./features/linarov"));
const Pixveal = lazy(() => import("./features/pixveal"));

// Brand resolution: this is kind of a duplicate of what already exists
// on the server This has been done here to avoid client code accessing
// server code.
const BRANDS = ["playfreud", "linarov", "pixveal"] as const;
type Brand = (typeof BRANDS)[number];

const resolveBrand = (): Brand => {
  const isBrand = (s: string): s is Brand =>
    (BRANDS as readonly string[]).includes(s);

  const segment = window.location.pathname.split("/")[1]?.toLowerCase() ?? "";
  if (isBrand(segment)) return segment;

  const label =
    window.location.hostname.replace(/^www\./, "").split(".")[0]?.toLowerCase() ??
    "";
  if (isBrand(label)) return label;

  return "playfreud";
};

const renderApplication = (brand: Brand) => {
  switch (brand) {
    case "linarov":
      return <Linarov />;
    case "pixveal":
      return <Pixveal />;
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
    <Suspense fallback={<LoadingSplash />}>
      {renderApplication(resolveBrand())}
    </Suspense>
  </StrictMode>,
);
