import { Router } from 'express';
import {
  checkCertification,
  submitApplication,
  getApplications,
  updateApplicationStatus,
} from '../controllers/certController.js';
import { validate } from '../middleware/validate.js';
import { createApplicationSchema, updateApplicationStatusSchema } from '../schemas/certSchemas.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

// Public verification check
router.get('/check', checkCertification);

// Applications (auth required)
router.post('/applications', authenticate, validate(createApplicationSchema), submitApplication);
router.get('/applications', authenticate, getApplications);
router.patch('/applications/:id/status', authenticate, authorizeRoles('admin'), validate(updateApplicationStatusSchema), updateApplicationStatus);

export default router;
