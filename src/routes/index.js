import { Router } from 'express';
import authRoutes from './auth-routes.js';
import publicRoutes from './public-routes.js';
import organizationRoutes from './organization-routes.js';
import articleRoutes from './article-routes.js';
import engagementRoutes from './engagement-routes.js';
import adminRoutes from './admin-routes.js';
import mediaRoutes from './media-routes.js';

const router = Router();
router.use('/auth', authRoutes);
router.use('/organizations', organizationRoutes);
router.use('/', publicRoutes);
router.use('/', articleRoutes);
router.use('/', engagementRoutes);
router.use('/admin/media', mediaRoutes);
router.use('/admin', adminRoutes);
export default router;
