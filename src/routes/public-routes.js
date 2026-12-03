import { Router } from 'express';
import { listArticles,showArticle,listCategories,listOrganizations,showOrganization,listEvents,showPublicProfile } from '../controllers/public-controller.js';
import { asyncHandler } from '../utils/async-handler.js';
const router=Router();
router.get('/profiles/:id',asyncHandler(showPublicProfile));
router.get('/articles',asyncHandler(listArticles));router.get('/articles/:slug',asyncHandler(showArticle));
router.get('/categories',asyncHandler(listCategories));router.get('/organizations',asyncHandler(listOrganizations));
router.get('/organizations/:slug',asyncHandler(showOrganization));router.get('/events',asyncHandler(listEvents));
export default router;
