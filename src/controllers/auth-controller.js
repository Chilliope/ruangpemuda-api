import { env } from '../config/env.js';
import { User } from '../models/user.js';
import { ApiError } from '../utils/api-error.js';

export async function me(req, res) {
  res.json({ success: true, data: { user: req.user } });
}

export async function updateProfile(req, res) {
  const name = String(req.body.name ?? req.user.name).trim();
  const bio = String(req.body.bio ?? req.user.bio ?? '').trim();
  if (!name || name.length > 120) throw new ApiError(422, 'Name must contain 1–120 characters.');
  if (bio.length > 500) throw new ApiError(422, 'Bio cannot exceed 500 characters.');
  await User.update(req.user.id, { name, bio: bio || null });
  res.json({ success: true, data: { user: { ...req.user, name, bio: bio || null } } });
}

export async function logout(req, res, next) {
  if (!req.session) return res.json({ success: true, message: 'Logged out.' });
  req.logout((logoutError) => {
    if (logoutError) return next(logoutError);
    req.session.destroy((sessionError) => {
      if (sessionError) return next(sessionError);
      res.clearCookie(env.session.cookieName, {
        httpOnly: true,
        secure: env.session.secure,
        sameSite: env.session.sameSite,
        domain: env.session.domain,
        path: '/',
      });
      res.json({ success: true, message: 'Logged out.' });
    });
  });
}
