import { AppError } from './errorHandler.js';

/**
 * Role authorization middleware
 * Checks if authenticated user has one of the allowed roles (e.g. 'admin', 'manufacturer')
 */
export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Forbidden: Access denied. Requires ${allowedRoles.join(' or ')} privileges.`,
          403
        )
      );
    }

    next();
  };
}
