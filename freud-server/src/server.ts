import express, { Request, Response } from "express";

const app = express();
const PORT = process.env.EXPRESS_PORT || 3001;

app.get("/", (req: Request, res: Response) => {
  res.send("Hello Freudians!");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
