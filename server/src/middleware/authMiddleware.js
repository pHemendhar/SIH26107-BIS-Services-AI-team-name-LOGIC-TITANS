import { verifyToken } from '../utils/jwt.js';
import { get } from '../config/db.js';
import { AppError } from './errorHandler.js';

/**
 * Authentication Middleware
 * Extracts Bearer token from Authorization header or cookie, verifies JWT, and attaches user object
 */
export async function authenticate(req, res, next) {
  try {
    let token = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return next(new AppError('Authentication required. Please log in.', 401));
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.id) {
      return next(new AppError('Invalid or expired authentication token. Please log in again.', 401));
    }

    const user = await get('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [decoded.id]);
    if (!user) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Optional Authentication Middleware
 * If token is present and valid, attaches user; otherwise allows request to proceed as guest
 */
export async function optionalAuthenticate(req, res, next) {
  try {
    let token = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (token) {
      const decoded = verifyToken(token);
      if (decoded && decoded.id) {
        const user = await get('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [decoded.id]);
        if (user) {
          req.user = user;
        }
      }
    }
    next();
  } catch (err) {
    // Silently continue for guests
    next();
  }
}
