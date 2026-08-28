import { Router } from 'express';
import { getStandardChecklist, evaluateComplianceAssessment } from '../controllers/complianceController.js';

const router = Router();

// Public: Get checklist for standard
router.get('/checklist/:standardId', getStandardChecklist);

// Public / Auth: Evaluate self-assessment questionnaire
router.post('/assess', evaluateComplianceAssessment);

export default router;
