import { query, get, run } from '../config/db.js';
import { successResponse } from '../utils/response.js';
import { AppError } from '../middleware/errorHandler.js';

export async function getStandards(req, res, next) {
  try {
    const { search = '', category = '', year = '', page = 1, limit = 9, sort = 'is_number' } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 9));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      conditions.push('(LOWER(is_number) LIKE ? OR LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(scope) LIKE ?)');
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (category.trim()) {
      conditions.push('LOWER(category) = LOWER(?)');
      params.push(category.trim());
    }

    if (year.trim()) {
      const yearNum = parseInt(year, 10);
      if (isNaN(yearNum)) {
        return next(new AppError('Query parameter "year" must be a valid integer.', 400));
      }
      conditions.push('year_of_issue = ?');
      params.push(yearNum);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Total count
    const countSql = `SELECT COUNT(*) AS total FROM standards ${whereClause}`;
    const totalResult = await get(countSql, params);
    const total = totalResult ? totalResult.total : 0;

    // Fetch paginated results
    const selectSql = `
      SELECT id, is_number, title, category, description, scope, year_of_issue, search_count, created_at 
      FROM standards 
      ${whereClause} 
      ORDER BY ${sort === 'year' ? 'year_of_issue DESC' : sort === 'popular' ? 'search_count DESC' : 'is_number ASC'} 
      LIMIT ? OFFSET ?
    `;
    const paginatedParams = [...params, limitNum, offset];
    const standards = await query(selectSql, paginatedParams);

    const totalPages = Math.ceil(total / limitNum) || 1;

    return successResponse(res, {
      standards,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasPrev: pageNum > 1,
        hasNext: pageNum < totalPages,
      },
    }, 'Standards retrieved successfully');
  } catch (err) {
    next(err);
  }
}

export async function getCategories(req, res, next) {
  try {
    const categories = await query(`
      SELECT category, COUNT(*) as count 
      FROM standards 
      GROUP BY category 
      ORDER BY count DESC
    `);
    return successResponse(res, categories, 'Categories retrieved');
  } catch (err) {
    next(err);
  }
}

export async function getStandardById(req, res, next) {
  try {
    const { id } = req.params;
    const stdId = parseInt(id, 10);
    
    let standard = null;
    if (!isNaN(stdId)) {
      standard = await get('SELECT * FROM standards WHERE id = ?', [stdId]);
    }

    if (!standard) {
      const isNumSearch = id.trim().replace(/^IS\s*/i, '');
      standard = await get(
        'SELECT * FROM standards WHERE LOWER(is_number) = LOWER(?) OR LOWER(is_number) LIKE LOWER(?)',
        [id.trim(), `%${isNumSearch}%`]
      );
    }

    if (!standard) {
      return next(new AppError(`Standard "${id}" not found`, 404));
    }

    // Increment search count
    await run('UPDATE standards SET search_count = search_count + 1 WHERE id = ?', [standard.id]);

    // Find related standards in same category
    const related = await query(
      'SELECT id, is_number, title, category, year_of_issue FROM standards WHERE category = ? AND id != ? LIMIT 3',
      [standard.category, standard.id]
    );

    return successResponse(res, { ...standard, related }, 'Standard details retrieved');
  } catch (err) {
    next(err);
  }
}


export async function createStandard(req, res, next) {
  try {
    const { is_number, title, category, description, scope, year_of_issue } = req.body;

    const existing = await get('SELECT id FROM standards WHERE LOWER(is_number) = LOWER(?)', [is_number.trim()]);
    if (existing) {
      return next(new AppError(`Standard ${is_number} already exists.`, 400));
    }

    const result = await run(
      'INSERT INTO standards (is_number, title, category, description, scope, year_of_issue) VALUES (?, ?, ?, ?, ?, ?)',
      [is_number.trim(), title.trim(), category.trim(), description.trim(), scope.trim(), year_of_issue]
    );

    const created = await get('SELECT * FROM standards WHERE id = ?', [result.lastInsertRowid]);
    return successResponse(res, created, 'Standard created successfully', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateStandard(req, res, next) {
  try {
    const { id } = req.params;
    const stdId = parseInt(id, 10);
    if (isNaN(stdId)) return next(new AppError('Invalid standard ID', 400));

    const existing = await get('SELECT * FROM standards WHERE id = ?', [stdId]);
    if (!existing) return next(new AppError('Standard not found', 404));

    const {
      is_number = existing.is_number,
      title = existing.title,
      category = existing.category,
      description = existing.description,
      scope = existing.scope,
      year_of_issue = existing.year_of_issue,
    } = req.body;

    await run(
      'UPDATE standards SET is_number = ?, title = ?, category = ?, description = ?, scope = ?, year_of_issue = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [is_number, title, category, description, scope, year_of_issue, stdId]
    );

    const updated = await get('SELECT * FROM standards WHERE id = ?', [stdId]);
    return successResponse(res, updated, 'Standard updated successfully');
  } catch (err) {
    next(err);
  }
}

export async function deleteStandard(req, res, next) {
  try {
    const { id } = req.params;
    const stdId = parseInt(id, 10);
    if (isNaN(stdId)) return next(new AppError('Invalid standard ID', 400));

    const existing = await get('SELECT id FROM standards WHERE id = ?', [stdId]);
    if (!existing) return next(new AppError('Standard not found', 404));

    await run('DELETE FROM standards WHERE id = ?', [stdId]);
    return successResponse(res, { id: stdId }, 'Standard deleted successfully');
  } catch (err) {
    next(err);
  }
}
