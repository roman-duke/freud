import { RawData, WebSocketServer } from "ws";
import express, { Express, NextFunction, Request, Response } from "express";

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

// Create a websocket server instance
const wss = new WebSocketServer({ server });

wss.on('connection', (socket) => {
  socket.on('error', console.error);

  socket.on('message', (data: RawData) => {
    console.log('Received: %s', JSON.parse(data.toString()));
  });

  // on initial connection, just send a greeting
  socket.send(JSON.stringify({ type: "WELCOME", message: "Hello Client!" }));
});
