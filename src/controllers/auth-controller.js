export async function me(req, res) {
  res.json({ success: true, data: { user: req.user } });
}

export async function logout(req, res, next) {
  if (!req.session) return res.json({ success: true, message: 'Logged out.' });
  req.logout((logoutError) => {
    if (logoutError) return next(logoutError);
    req.session.destroy((sessionError) => {
      if (sessionError) return next(sessionError);
      res.clearCookie(process.env.SESSION_COOKIE_NAME || 'rp.sid', {
        httpOnly: true,
        secure: process.env.SESSION_COOKIE_SECURE === 'true' || process.env.APP_ENV === 'production',
        sameSite: process.env.SESSION_COOKIE_SAME_SITE || 'lax',
        domain: process.env.SESSION_COOKIE_DOMAIN || undefined,
        path: '/',
      });
      res.json({ success: true, message: 'Logged out.' });
    });
  });
}
