import { Router } from 'express';
import { get } from '../config/db.js';
import { successResponse } from '../utils/response.js';

const router = Router();

router.get('/health', async (req, res, next) => {
  try {
    const dbTest = await get('SELECT 1 as is_alive');
    const standardsCount = await get('SELECT COUNT(*) as count FROM standards');

    return successResponse(res, {
      status: 'healthy',
      service: 'BIS Sahayak API',
      version: '1.0.0',
      uptime_seconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database: {
        status: dbTest && dbTest.is_alive === 1 ? 'connected' : 'disconnected',
        indexed_standards_count: standardsCount ? standardsCount.count : 0,
      },
    }, 'BIS Sahayak API is operational and healthy');
  } catch (err) {
    next(err);
  }
});

export default router;
