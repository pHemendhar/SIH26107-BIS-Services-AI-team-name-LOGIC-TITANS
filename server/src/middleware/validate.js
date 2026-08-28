import { AppError } from './errorHandler.js';

/**
 * Zod request validation middleware generator
 * Validates req.body, req.query, or req.params against a Zod schema
 */
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      const dataToValidate = req[source];
      const parsed = schema.parse(dataToValidate);
      req[source] = parsed; // Replace with sanitized/coerced data
      next();
    } catch (err) {
      if (err.errors) {
        const formattedErrors = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return next(new AppError('Invalid request parameters or payload', 400, formattedErrors));
      }
      return next(new AppError('Request validation failed', 400));
    }
  };
}
