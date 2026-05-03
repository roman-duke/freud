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
