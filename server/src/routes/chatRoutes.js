import { Router } from 'express';
import { handleChatQuery, getChatHistory, clearChatHistory, submitChatFeedback } from '../controllers/chatController.js';
import { validate } from '../middleware/validate.js';
import { chatQuerySchema, feedbackSchema } from '../schemas/chatSchemas.js';
import { chatLimiter } from '../middleware/rateLimiter.js';
import { optionalAuthenticate, authenticate } from '../middleware/authMiddleware.js';

const router = Router();

// Submit query to RAG AI (rate limited, optional auth to link user_id)
router.post('/', chatLimiter, optionalAuthenticate, validate(chatQuerySchema), handleChatQuery);

// Chat history (requires auth)
router.get('/history', authenticate, getChatHistory);
router.delete('/history', authenticate, clearChatHistory);

// Chat feedback (thumbs up/down)
router.post('/feedback', optionalAuthenticate, validate(feedbackSchema), submitChatFeedback);

export default router;

