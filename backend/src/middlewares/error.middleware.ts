import { Request, Response, NextFunction } from "express";
import { HttpError } from "../utils/httpError";

export const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }

  console.error("Unexpected error", err);
  res.status(500).json({ message: "Internal server error" });
};

