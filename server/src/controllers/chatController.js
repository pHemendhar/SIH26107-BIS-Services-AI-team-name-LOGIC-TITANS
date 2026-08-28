import { processRagQuery } from '../services/ragService.js';
import { query, run } from '../config/db.js';
import { successResponse } from '../utils/response.js';

export async function handleChatQuery(req, res, next) {
  try {
    const { question, standardId } = req.body;
    const userId = req.user ? req.user.id : null;

    const ragResult = await processRagQuery(question, userId, standardId);
    return successResponse(res, ragResult, 'Query processed successfully');
  } catch (err) {
    next(err);
  }
}

export async function getChatHistory(req, res, next) {
  try {
    const userId = req.user ? req.user.id : null;
    if (!userId) {
      return successResponse(res, [], 'Guest sessions do not persist chat history');
    }

    const history = await query(
      'SELECT id, question, answer, cited_standard_ids, created_at FROM chat_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 30',
      [userId]
    );

    const formatted = history.map((h) => ({
      ...h,
      cited_standard_ids: JSON.parse(h.cited_standard_ids || '[]'),
    }));

    return successResponse(res, formatted, 'User chat history retrieved');
  } catch (err) {
    next(err);
  }
}

export async function clearChatHistory(req, res, next) {
  try {
    const userId = req.user ? req.user.id : null;
    if (userId) {
      await run('DELETE FROM chat_history WHERE user_id = ?', [userId]);
    }
    return successResponse(res, null, 'Chat history cleared');
  } catch (err) {
    next(err);
  }
}

export async function submitChatFeedback(req, res, next) {
  try {
    const { question, rating, comment } = req.body;
    const userId = req.user ? req.user.id : null;

    await run(
      'INSERT INTO chat_feedback (user_id, question, rating, comment) VALUES (?, ?, ?, ?)',
      [userId, question.trim(), rating, comment ? comment.trim() : null]
    );

    return successResponse(res, { success: true }, 'Feedback submitted successfully', 201);
  } catch (err) {
    next(err);
  }
}

