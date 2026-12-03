import { Router } from 'express';
import { authenticate, requirePlatformRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/async-handler.js';
import { listExternalMedia, createExternalMedia, deleteExternalMedia, listMediaDepartments } from '../controllers/media-controller.js';

const router = Router();
router.use(authenticate, requirePlatformRole('admin', 'super_admin'));
router.get('/departments', asyncHandler(listMediaDepartments));
router.get('/', asyncHandler(listExternalMedia));
router.post('/', asyncHandler(createExternalMedia));
router.delete('/:id', asyncHandler(deleteExternalMedia));
export default router;
