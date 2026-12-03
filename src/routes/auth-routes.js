import { Router } from 'express';
import passport, { isGoogleOAuthConfigured } from '../config/passport.js';
import { me, updateProfile, logout } from '../controllers/auth-controller.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/async-handler.js';
import { ApiError } from '../utils/api-error.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/google', (req, res, next) => {
  if (!isGoogleOAuthConfigured()) return next(new ApiError(503, 'Google OAuth belum dikonfigurasi. Isi GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET.'));
  passport.authenticate('google', { scope: ['profile', 'email'], session: true })(req, res, next);
});

router.get('/google/callback', (req, res, next) => {
  if (!isGoogleOAuthConfigured()) return next(new ApiError(503, 'Google OAuth belum dikonfigurasi.'));
  passport.authenticate('google', {
    failureRedirect: `${env.frontendUrl.replace(/\/$/, '')}/?auth=failed`,
    failureMessage: true,
  })(req, res, () => {
    req.session.save((error) => {
      if (error) return next(error);
      res.redirect(`${env.frontendUrl.replace(/\/$/, '')}/admin`);
    });
  });
});

router.get('/me', authenticate, asyncHandler(me));
router.patch('/profile', authenticate, asyncHandler(updateProfile));
router.post('/logout', asyncHandler(logout));

export default router;
