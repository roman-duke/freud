import { Router } from "express";
import { recordEvent } from "../services/analytics";

const pixvealRouter = Router();

// Pixveal grades client-side, so the server never sees a round. The client
// reports the outcome here once, when the round locks (win or loss).
pixvealRouter.post("/event", async (req, res) => {
  const { date, result, triesUsed } = req.body ?? {};
  await recordEvent(req, res, {
    eventType: "pixveal_attempt",
    brand: "pixveal",
    entityId: typeof date === "string" ? date : null,
    properties: {
      result: result === "won" ? "won" : "lost",
      triesUsed: Number.isFinite(triesUsed) ? triesUsed : null,
    },
  });
  res.status(204).end();
});

// Demand signal for the not-yet-built account feature — the client already
// POSTs here when a player says they'd want an account.
pixvealRouter.post("/account-interest", async (req, res) => {
  await recordEvent(req, res, {
    eventType: "account_interest",
    brand: "pixveal",
  });
  res.status(204).end();
});

export default pixvealRouter;
