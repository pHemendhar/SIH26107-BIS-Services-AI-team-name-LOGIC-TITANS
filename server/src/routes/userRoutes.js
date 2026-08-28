import { Router } from 'express';
import { getSavedStandards, saveStandard, unsaveStandard } from '../controllers/userController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/saved-standards', authenticate, getSavedStandards);
router.post('/saved-standards/:standardId', authenticate, saveStandard);
router.delete('/saved-standards/:standardId', authenticate, unsaveStandard);

export default router;
