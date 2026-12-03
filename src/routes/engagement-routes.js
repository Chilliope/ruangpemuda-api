import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/async-handler.js';
import { listComments, createComment, toggleLike, recordShare } from '../controllers/engagement-controller.js';

const router = Router();
router.get('/comments/:type/:id', asyncHandler(listComments));
router.post('/comments/:type/:id', authenticate, asyncHandler(createComment));
router.post('/engagement/:type/:id/like', authenticate, asyncHandler(toggleLike));
router.post('/engagement/:type/:id/share', authenticate, asyncHandler(recordShare));
export default router;
