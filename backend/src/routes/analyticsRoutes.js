import { Router } from 'express';
import { getStatistics, getRevenue } from '../controllers/analyticsController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = Router();

router.use(requireAdmin);
router.get('/statistics', getStatistics);
router.get('/revenue', getRevenue);

export default router;
