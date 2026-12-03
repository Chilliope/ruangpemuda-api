import { Router } from 'express';
import { authenticate, requirePlatformRole } from '../middleware/auth.js';
import { verifyOrganization, rejectOrganization } from '../controllers/admin-controller.js';
import { asyncHandler } from '../utils/async-handler.js';

const router = Router();
router.use(authenticate, requirePlatformRole('super_admin'));
router.patch('/organizations/:id/verify', asyncHandler(verifyOrganization));
router.patch('/organizations/:id/reject', asyncHandler(rejectOrganization));
export default router;
