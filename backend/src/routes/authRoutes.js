import { Router } from 'express';
import { loginAdmin, getMe, changeAdminPassword } from '../controllers/authController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { loginRateLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validateRequest.js';
import { loginSchema, changePasswordSchema } from '../validators/schemas.js';

const router = Router();

router.post('/login', loginRateLimiter, validateBody(loginSchema), loginAdmin);
router.get('/me', requireAdmin, getMe);
router.post(
  '/change-password',
  requireAdmin,
  validateBody(changePasswordSchema),
  changeAdminPassword
);

export default router;
