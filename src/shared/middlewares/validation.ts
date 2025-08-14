// Middleware factory to validate request parts (body/query/params) using Zod schemas.
import { ZodObject, ZodError } from 'zod';
import { Request, Response, NextFunction } from 'express';

export const validateSchema =
  (schema: ZodObject<any>, property: 'body' | 'query' | 'params' = 'body') =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      req[property] = schema.parse(req[property]);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return res.status(400).json({
          error: 'Validation error',
          details: err.issues.map(issue => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        });
      }
      next(err);
    }
  };
