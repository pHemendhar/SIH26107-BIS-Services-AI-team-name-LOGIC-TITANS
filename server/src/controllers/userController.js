import { query, get, run } from '../config/db.js';
import { successResponse } from '../utils/response.js';
import { AppError } from '../middleware/errorHandler.js';

export async function getSavedStandards(req, res, next) {
  try {
    const userId = req.user.id;
    const saved = await query(`
      SELECT s.*, ss.saved_at 
      FROM standards s 
      JOIN saved_standards ss ON s.id = ss.standard_id 
      WHERE ss.user_id = ? 
      ORDER BY ss.saved_at DESC
    `, [userId]);

    return successResponse(res, saved, 'Saved standards retrieved');
  } catch (err) {
    next(err);
  }
}

export async function saveStandard(req, res, next) {
  try {
    const userId = req.user.id;
    const { standardId } = req.params;
    const stdId = parseInt(standardId, 10);

    if (isNaN(stdId)) return next(new AppError('Invalid standard ID', 400));

    const standard = await get('SELECT id FROM standards WHERE id = ?', [stdId]);
    if (!standard) return next(new AppError('Standard not found', 404));

    // Check if already saved
    const existing = await get('SELECT id FROM saved_standards WHERE user_id = ? AND standard_id = ?', [userId, stdId]);
    if (!existing) {
      await run('INSERT INTO saved_standards (user_id, standard_id) VALUES (?, ?)', [userId, stdId]);
    }

    return successResponse(res, { saved: true, standardId: stdId }, 'Standard bookmarked successfully');
  } catch (err) {
    next(err);
  }
}

export async function unsaveStandard(req, res, next) {
  try {
    const userId = req.user.id;
    const { standardId } = req.params;
    const stdId = parseInt(standardId, 10);

    if (isNaN(stdId)) return next(new AppError('Invalid standard ID', 400));

    await run('DELETE FROM saved_standards WHERE user_id = ? AND standard_id = ?', [userId, stdId]);
    return successResponse(res, { saved: false, standardId: stdId }, 'Bookmark removed');
  } catch (err) {
    next(err);
  }
}
