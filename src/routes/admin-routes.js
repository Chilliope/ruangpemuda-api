import { Router } from 'express';
import { authenticate, requirePlatformRole } from '../middleware/auth.js';
import {
  verifyOrganization, rejectOrganization,
  listDepartments, createDepartment, listAdminUsers, setAdminRole,
  setMemberDepartments, listOrganizationMembers, listComments, moderateComment,
} from '../controllers/admin-controller.js';
import { asyncHandler } from '../utils/async-handler.js';

const router = Router();
router.use(authenticate, requirePlatformRole('super_admin'));
router.patch('/organizations/:id/verify', asyncHandler(verifyOrganization));
router.patch('/organizations/:id/reject', asyncHandler(rejectOrganization));
router.get('/departments', asyncHandler(listDepartments));
router.post('/departments', asyncHandler(createDepartment));
router.get('/users', asyncHandler(listAdminUsers));
router.patch('/users/:id/role', asyncHandler(setAdminRole));
router.get('/members', asyncHandler(listOrganizationMembers));
router.patch('/members/:userId/departments', asyncHandler(setMemberDepartments));
router.get('/comments', asyncHandler(listComments));
router.patch('/comments/:id/moderate', asyncHandler(moderateComment));
export default router;
