import { query, get, run } from '../config/db.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { signToken } from '../utils/jwt.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AppError } from '../middleware/errorHandler.js';

export async function signup(req, res, next) {
  try {
    const { name, email, password, role = 'public' } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existing = await get('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing) {
      return next(new AppError('An account with this email address already exists.', 400));
    }

    const passwordHash = await hashPassword(password);
    const result = await run(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name.trim(), normalizedEmail, passwordHash, role]
    );

    const newUser = {
      id: result.lastInsertRowid,
      name: name.trim(),
      email: normalizedEmail,
      role,
      created_at: new Date().toISOString(),
    };

    const token = signToken({ id: newUser.id, role: newUser.role });

    return successResponse(
      res,
      { user: newUser, token },
      'Account created successfully',
      201
    );
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await get('SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ?', [normalizedEmail]);
    if (!user) {
      return next(new AppError('Invalid email or password', 401));
    }

    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      return next(new AppError('Invalid email or password', 401));
    }

    const token = signToken({ id: user.id, role: user.role });

    const userProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
    };

    return successResponse(
      res,
      { user: userProfile, token },
      'Logged in successfully'
    );
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res) {
  return successResponse(res, null, 'Logged out successfully');
}

export async function getMe(req, res) {
  return successResponse(res, { user: req.user }, 'User profile retrieved');
}
