import { Router } from 'express';
import {
  getStandards,
  getCategories,
  getStandardById,
  createStandard,
  updateStandard,
  deleteStandard,
} from '../controllers/standardsController.js';
import { validate } from '../middleware/validate.js';
import { createStandardSchema, updateStandardSchema } from '../schemas/standardsSchemas.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

// Public routes
router.get('/', getStandards);
router.get('/categories', getCategories);
router.get('/:id', getStandardById);

// Admin-only management routes
router.post('/', authenticate, authorizeRoles('admin'), validate(createStandardSchema), createStandard);
router.put('/:id', authenticate, authorizeRoles('admin'), validate(updateStandardSchema), updateStandard);
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteStandard);

export default router;
