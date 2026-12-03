import { env } from '../config/env.js';

export async function me(req, res) {
  res.json({ success: true, data: { user: req.user } });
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
