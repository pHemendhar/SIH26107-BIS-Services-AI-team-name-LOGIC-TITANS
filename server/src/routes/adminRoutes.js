import { Router } from 'express';
import { getUsers, getAnalytics } from '../controllers/adminController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

// Protect all admin routes with auth and role check
router.use(authenticate, authorizeRoles('admin'));

router.get('/users', getUsers);
router.get('/analytics', getAnalytics);

export default router;
