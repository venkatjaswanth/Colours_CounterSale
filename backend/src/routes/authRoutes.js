import { Router } from 'express';
import {
  loginAdmin,
  getMe,
  changeAdminPassword,
  refreshAdminSession,
} from '../controllers/authController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { loginRateLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validateRequest.js';
import {
  loginSchema,
  changePasswordSchema,
  refreshTokenSchema,
} from '../validators/schemas.js';

const router = Router();

router.post('/login', loginRateLimiter, validateBody(loginSchema), loginAdmin);
router.post('/refresh', validateBody(refreshTokenSchema), refreshAdminSession);
router.get('/me', requireAdmin, getMe);
router.post(
  '/change-password',
  requireAdmin,
  validateBody(changePasswordSchema),
  changeAdminPassword
);

export default router;
