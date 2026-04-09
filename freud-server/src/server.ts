import { RawData, WebSocketServer } from "ws";
import express, { Express, NextFunction, Request, Response } from "express";
import { GameSocket, socketMessageReqSchema } from "./schemas/socket";
import { handleGameAction } from "./sockets/game-handler";
import "dotenv/config";
import { handleChatAction } from "./sockets/chat-handler";

const app: Express = express();
const port = process.env.EXPRESS_PORT || 3001;

// Configure express to handle JSON data
app.use(express.json());

// General error handling for now, to be updated later
app.use((err, _req: Request, res: Response) => {
  console.error(err);
  res.status(500).send("Internal Server Error");
});

app.get("/", (_req: Request, res: Response) => {
  res.send("Hello Freudians!");
});

const server = app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

// Create a websocket server instance that is attached to the currently
// running HTTP server
const wss = new WebSocketServer({ server });

wss.on("connection", (socket: GameSocket) => {
  socket.on("error", console.error);

  socket.on("message", (msg: RawData) => {
    // We shall assume the happy path for now, because
    // an error could occur in the incoming message.
    const data = JSON.parse(msg.toString() ?? "");
    const result = socketMessageReqSchema.safeParse(data);

    if (result.error) {
      socket.send(
        JSON.stringify({ type: "Error", message: "Invalid payload received!" }),
      );
      return;
    }

    const parsedData = result.data;

    if (parsedData.type === "game") {
      handleGameAction(parsedData.body, socket);
    } else if (parsedData.type === "chat") {
      handleChatAction(parsedData.body);
    }
  });

  socket.on("close", () => {
    if (!socket.playerId) return;
    const action = {
      type: "leaveRoom",
      payload: {
        playerId: socket.playerId,
      },
    } as const;

    handleGameAction(action, socket);
  });

  // on initial connection, just send a greeting
  socket.send(JSON.stringify({ type: "WELCOME", message: "Hello Client!" }));
});
