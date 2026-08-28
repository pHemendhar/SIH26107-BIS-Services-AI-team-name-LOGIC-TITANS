import { query, get } from '../config/db.js';
import { successResponse } from '../utils/response.js';

export async function getUsers(req, res, next) {
  try {
    const users = await query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    return successResponse(res, users, 'Users list retrieved');
  } catch (err) {
    next(err);
  }
}

export async function getAnalytics(req, res, next) {
  try {
    // 1. Total counts
    const standardsCount = await get('SELECT COUNT(*) as count FROM standards');
    const usersCount = await get('SELECT COUNT(*) as count FROM users');
    const chatQueriesCount = await get('SELECT COUNT(*) as count FROM chat_history');
    const certsCount = await get('SELECT COUNT(*) as count FROM certifications');
    const appsCount = await get('SELECT COUNT(*) as count FROM certification_applications');

    // 2. Top searched standards
    const topStandards = await query(
      'SELECT id, is_number, title, category, search_count FROM standards ORDER BY search_count DESC, id ASC LIMIT 5'
    );

    // 3. User breakdown by role
    const usersByRole = await query('SELECT role, COUNT(*) as count FROM users GROUP BY role');

    // 4. Applications by status
    const appsByStatus = await query(
      'SELECT status, COUNT(*) as count FROM certification_applications GROUP BY status'
    );

    // 5. Recent chat queries
    const recentQueries = await query(
      'SELECT id, question, created_at FROM chat_history ORDER BY created_at DESC LIMIT 5'
    );

    return successResponse(res, {
      totals: {
        standards: standardsCount ? standardsCount.count : 0,
        users: usersCount ? usersCount.count : 0,
        chatQueries: chatQueriesCount ? chatQueriesCount.count : 0,
        certifications: certsCount ? certsCount.count : 0,
        applications: appsCount ? appsCount.count : 0,
      },
      topStandards,
      usersByRole,
      appsByStatus,
      recentQueries,
    }, 'Admin analytics data retrieved');
  } catch (err) {
    next(err);
  }
}
