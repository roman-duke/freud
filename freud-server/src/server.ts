import { RawData, WebSocketServer } from "ws";
import express, {
  ErrorRequestHandler,
  Express,
  NextFunction,
  Request,
  Response,
} from "express";
import { GameSocket, socketMessageReqSchema } from "./schemas/socket";
import { handleGameAction } from "./sockets/game-handler";
import { gameService } from "./services/game";
import "dotenv/config";
import { handleChatAction } from "./sockets/chat-handler";
import { disconnectTimerMap, socketMap } from "./sockets/socket-map";
import path from "path";
import { toCyan } from "./utils";
import cors from "cors";
import routes from "./routes";
import { resolveBrandKey, siteConfig } from "./config";
import { readFileSync } from "fs";
import { ensureDeviceId } from "./middleware";

// Last-resort net: a stray unhandled promise rejection (e.g. deep in an async
// game loop that nobody awaited) would otherwise crash the whole process. Log
// it instead so the server stays up.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

const HEARTBEAT_INTERVAL = 5_000;

const app: Express = express();
const port = Number(process.env.EXPRESS_PORT) || 3001;

// Configure express to handle JSON data
app.use(express.json());

app.use(cors()); // allow all origins

// General error handling for now, to be updated later
app.use(
  (
    err: ErrorRequestHandler,
    _req: Request,
    res: Response,
    _next: NextFunction,
  ) => {
    console.error(err);
    res.status(500).send("Internal Server Error");
  },
);

app.use(ensureDeviceId);

// API routes
app.use("/api", routes);

// Serve built client static files. index: false so "/" isn't served the raw
// index.html here — it must fall through to the templating catch-all below.
app.use(
  express.static(path.join(__dirname, "../../freud-client/dist"), {
    index: false,
  }),
);

// The templated HTML shell — it is to be run once at startup (it never changes at
// runtime), so requests only do in-memory token interpolation and not per-request
// I/O which would block the event loop, although the operation is pretty inexpensive
const INDEX_TEMPLATE = readFileSync(
  path.join(__dirname, "../../freud-client/dist/index.html"),
  "utf-8",
);

// Catch all fallback, dynamically templatize
app.get("/{*splat}", (req, res) => {
  const config = siteConfig[resolveBrandKey(req.hostname, req.path)];

  const origin = `https://${req.hostname}`;
  const html = INDEX_TEMPLATE.replaceAll("{{TITLE}}", config.title)
    .replaceAll("{{DESCRIPTION}}", config.description)
    .replaceAll("{{FAVICON}}", config.favicon)
    .replaceAll("{{OG_IMAGE}}", origin + config.image)
    .replaceAll("{{SITE_NAME}}", config.name)
    .replaceAll("{{APPLE_TOUCH_ICON}}", config["apple-icon"])
    .replaceAll("{{URL}}", origin + req.url);

  // Dynamic + per-domain: keep shared caches (CDNs) from ever cross-serving it.
  res.set("Cache-Control", "no-store");
  res.send(html);
});

const server = app.listen(port, "0.0.0.0", () => {
  console.log(toCyan(`Express Server running at http://localhost:${port}`));
});

// Create a websocket server instance that is attached to the currently
// running HTTP server
const wss = new WebSocketServer({ server });

const heartbeat = setInterval(() => {
  wss.clients.forEach((ws) => {
    const socket = ws as GameSocket;

    if (!socket.isAlive) {
      socket.terminate();
      return;
    }

    socket.isAlive = false;
    socket.ping();
    socket.send(JSON.stringify({ type: "ping" }));
  });
}, HEARTBEAT_INTERVAL);

wss.on("close", () => clearInterval(heartbeat));

wss.on("connection", (socket: GameSocket) => {
  socket.isAlive = true;
  socket.on("pong", () => (socket.isAlive = true));
  socket.on("error", console.error);

  socket.on("message", (msg: RawData) => {
    try {
      // We shall assume the happy path for now, because
      // an error could occur in the incoming message.
      const data = JSON.parse(msg.toString() ?? "");
      const result = socketMessageReqSchema.safeParse(data);

      if (result.error) {
        socket.send(
          JSON.stringify({
            type: "Error",
            message: "Invalid payload received!",
          }),
        );
        return;
      }

      const parsedData = result.data;

      if (parsedData.type === "game") {
        handleGameAction(parsedData.body, socket);
      } else if (parsedData.type === "chat") {
        handleChatAction(parsedData.body, socket);
      }
    } catch (err) {
      console.error("TODO: Unimplemented error", err);
    }
  });

  socket.on("close", (code) => {
    const playerId = socket.playerId;
    if (!playerId) return;

    // Remove the stale socket mapping immediately so message broadcasts
    // aren't attempted to be sent to dead connections.
    // TODO: Actually, don't remove it immediately, think about a
    // temporary state that it can be in (perhaps put it in a
    // queue, so that if the socket re-connection is established in the
    // grace period, then the messages that the player missed would
    // be restored)
    socketMap.delete(playerId);

    const action = {
      type: "leaveRoom",
      payload: { playerId },
    } as const;

    // Clean leave - no grace period, evict immediately
    if (code === 1000 || code === 1001) {
      handleGameAction(action, socket);
      return;
    }

    // Start a grace period — only evict if the player doesn't reconnect in time
    const timerId = setTimeout(() => {
      disconnectTimerMap.delete(playerId);

      handleGameAction(action, socket);
    }, gameService.getDisconnectGracePeriod(playerId));

    disconnectTimerMap.set(playerId, timerId);
  });
});
