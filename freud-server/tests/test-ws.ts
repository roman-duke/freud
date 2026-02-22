import WebSocket, { RawData } from "ws";

const ws = new WebSocket("ws://localhost:3001");

ws.on("open", () => {
  console.log("Connected!");
  ws.send(JSON.stringify({ type: "HELLO", message: "Hey Server!" }));
});

ws.on("message", (data: RawData) => {
  console.log("Received:", JSON.parse(data.toString()))
});

ws.on("error", console.error);
ws.on("close", () => console.log("Connection closed"));
