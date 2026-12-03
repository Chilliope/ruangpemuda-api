import { Router } from 'express';
import { authenticate, requirePlatformRole } from '../middleware/auth.js';
import { requireFields } from '../middleware/validate.js';
import { store, moderate } from '../controllers/article-controller.js';
import { asyncHandler } from '../utils/async-handler.js';

const router = Router();
router.post(
  '/organizations/:organizationId/articles',
  authenticate,
  requireFields(['title', 'content']),
  asyncHandler(store),
);
router.patch(
  '/editor/articles/:id/:decision',
  authenticate,
  requirePlatformRole('editor', 'super_admin'),
  asyncHandler((req, res) => {
    if (!['publish', 'reject'].includes(req.params.decision)) {
      res.status(400).json({ success: false, message: 'Decision must be publish or reject.' });
      return;
    }
    return moderate(req, res);
  }),
);
export default router;
