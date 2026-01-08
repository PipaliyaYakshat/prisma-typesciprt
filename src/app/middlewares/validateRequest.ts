import { NextFunction, Request, Response } from "express";
import { ZodError, ZodObject, ZodRawShape } from "zod";

const validateRequest =
  (schema: ZodObject<ZodRawShape>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // First try: validate combined shape { body, query, params }
      try {
        await schema.parseAsync({
          body: req.body,
          query: req.query,
          params: req.params,
        });
        return next();
      } catch (firstError: unknown) {
        // If the schema is designed to validate only the body (common case),
        // try parsing req.body directly as a fallback.
        if (firstError instanceof ZodError) {
          try {
            await schema.parseAsync(req.body);
            return next();
          } catch (secondError: unknown) {
            if (secondError instanceof ZodError) {
              return res.status(400).json({
                success: false,
                message: "Validation error",
                errors: secondError.issues.map((issue) => ({
                  path: issue.path.join("."),
                  message: issue.message,
                })),
              });
            }
            // not a ZodError on the second attempt, rethrow
            throw secondError;
          }
        }
        // first attempt failed with a non-Zod error, rethrow
        throw firstError;
      }
    } catch (error: unknown) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        });
      }

      next(error);
    }
  };

export default validateRequest;