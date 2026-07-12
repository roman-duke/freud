import { randomUUID } from "crypto";
import { NextFunction, Request, Response } from "express";
import { ZodObject, ZodError } from "zod";

export const validate = (schema: ZodObject) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsedReq = schema.parse({
        body: req.body,
      });

      // Mutate the req object before passing control to the next middleware function
      // TODO - Come back to look at a much better and principled way of doing this
      req.body = parsedReq.body;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          message: "Validation Error",
          details: error.issues.map((val) => ({
            [`${val.path}`]: val.message,
          })),
        });
      }
      next(error);
    }
  };
};

// middleware for minting the cookie that is to be used when sending events
const DEVICE_COOKIE = "freud_did";

export const ensureDeviceId = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let deviceId = readCookie(req, DEVICE_COOKIE);
  if (!deviceId) {
    deviceId = randomUUID();
    res.cookie(DEVICE_COOKIE, deviceId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 24 * 365 * 0.5, // 6 months
      path: "/",
    });
  }
  res.locals.deviceId = deviceId;
  next();
};

function readCookie(req: Request, name: string): string | null {
  const cookies = req.headers.cookie;
  if (!cookies) return null;

  for (const cookie of cookies.split(";")) {
    const eq = cookie.indexOf("=");
    if (eq === -1) continue;
    const key = cookie.slice(0, eq).trim();
    if (key === name) return decodeURIComponent(cookie.slice(eq + 1).trim());
  }

  return null;
}
