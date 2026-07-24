import { Router } from 'express';
import { InvestorController } from '../controllers/investorController.js';
import { requireAuth } from '../middleware/authContext.js';

const router = Router();

router.get('/me', requireAuth, InvestorController.getMe);
router.post('/', requireAuth, InvestorController.createOrUpdate);
router.get('/matches', requireAuth, InvestorController.getMatches);
router.get('/watchlist', requireAuth, InvestorController.getWatchlist);
router.post('/watchlist/:startupId', requireAuth, InvestorController.toggleWatchlist);

export default router;
