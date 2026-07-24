import { Router } from 'express';
import { MessageController } from '../controllers/messageController.js';
import { requireAuth } from '../middleware/authContext.js';

const router = Router();

router.get('/conversations', requireAuth, MessageController.getConversations);
router.get('/thread/:recipientId', requireAuth, MessageController.getThread);
router.post('/send', requireAuth, MessageController.send);

export default router;
