import { RawData, WebSocketServer } from "ws";
import express, { Express, NextFunction, Request, Response } from "express";
import { socketMessageSchema } from "./schemas/socket";
import { handleGameMessage } from "./sockets/game-handler";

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

wss.on("connection", (socket) => {
  socket.on("error", console.error);

  socket.on("message", (msg: RawData) => {
    // We shall assume the happy path for now, because
    // an error could occur in the incoming message.
    const data = JSON.parse(msg.toString() ?? "");
    const result = socketMessageSchema.safeParse(data);

    if (result.error) {
      return;
    }

    const parsedData = result.data;

    if (parsedData.type === "game") {
      handleGameMessage(parsedData.body, socket, wss);
    } else if (parsedData.type === "chat") {
      // TODO: Implement the chat feature
    }
  });

  // on initial connection, just send a greeting
  socket.send(JSON.stringify({ type: "WELCOME", message: "Hello Client!" }));
});
