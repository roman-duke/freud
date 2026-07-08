import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./app/App.tsx";
import Linarov from "./features/linarov";

// Lightweight path-based routing: the App is a single pseudo-routed
// SPA. This branching is done here so as to avoid mounting the context
// providers used for the game.
const isLinarov = window.location.pathname === "/linarov";

createRoot(document.getElementById("root")!).render(
  <StrictMode>{isLinarov ? <Linarov /> : <App />}</StrictMode>,
);
