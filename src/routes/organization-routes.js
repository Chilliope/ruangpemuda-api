import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireFields } from '../middleware/validate.js';
import { store,mine,join } from '../controllers/organization-controller.js';
import { asyncHandler } from '../utils/async-handler.js';
const router=Router();router.use(authenticate);
router.get('/mine',asyncHandler(mine));router.post('/',requireFields(['name','type']),asyncHandler(store));router.post('/:id/join',asyncHandler(join));
export default router;
