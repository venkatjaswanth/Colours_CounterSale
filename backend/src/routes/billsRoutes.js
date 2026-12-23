import { Router } from 'express';
import {
  createBill,
  listBills,
  getLatestBill,
  getBillById,
} from '../controllers/billsController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { validateBody } from '../middleware/validateRequest.js';
import { createBillSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAdmin);
router.post('/', validateBody(createBillSchema), createBill);
router.get('/', listBills);
router.get('/latest', getLatestBill);
router.get('/:id', getBillById);

export default router;
