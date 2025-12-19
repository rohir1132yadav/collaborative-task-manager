import { RequestHandler } from "express";
import { ZodSchema } from "zod";
import { HttpError } from "./httpError";

type RequestLocation = "body" | "query" | "params";

export const validate =
  (schema: ZodSchema, location: RequestLocation = "body"): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req[location]);
    if (!result.success) {
      const message = result.error.issues.map((i) => i.message).join(", ");
      next(new HttpError(400, message));
      return;
    }

    // Mutate request with parsed data for downstream strict types
    (req as any)[location] = result.data;
    next();
  };

