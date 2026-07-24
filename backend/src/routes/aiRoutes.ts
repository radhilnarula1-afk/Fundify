import { Router } from 'express';
import { AIController } from '../controllers/aiController.js';
import { requireAuth } from '../middleware/authContext.js';

const router = Router();

router.post('/analyze-startup', requireAuth, AIController.analyzeStartup);
router.post('/generate-memo', requireAuth, AIController.generateMemo);
router.post('/due-diligence', requireAuth, AIController.dueDiligence);

export default router;
