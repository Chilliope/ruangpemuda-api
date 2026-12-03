import { Router } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import { listPublicMedia } from '../controllers/media-controller.js';

const router = Router();
router.get('/', asyncHandler(listPublicMedia));
export default router;
