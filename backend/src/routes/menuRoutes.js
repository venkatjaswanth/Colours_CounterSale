import { Router } from 'express';
import {
  listMenuItems,
  createMenuItem,
  updateMenuItem,
  setMenuItemActive,
} from '../controllers/menuController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { validateBody } from '../middleware/validateRequest.js';
import { menuItemSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAdmin);
router.get('/', listMenuItems);
router.post('/', validateBody(menuItemSchema), createMenuItem);
router.put('/:id', validateBody(menuItemSchema), updateMenuItem);
router.patch('/:id/archive', setMenuItemActive(false));
router.patch('/:id/restore', setMenuItemActive(true));

export default router;
