import { Router } from 'express';
import authRoutes from './auth-routes.js';
import publicRoutes from './public-routes.js';
import organizationRoutes from './organization-routes.js';
import articleRoutes from './article-routes.js';
import adminRoutes from './admin-routes.js';

const router = Router();
router.use('/auth', authRoutes);
// Register specific organization paths before /organizations/:slug.
router.use('/organizations', organizationRoutes);
router.use('/', publicRoutes);
router.use('/', articleRoutes);
router.use('/admin', adminRoutes);
export default router;
