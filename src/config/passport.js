import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { randomBytes } from 'node:crypto';
import { User } from '../models/user.js';
import { env } from './env.js';

export function configurePassport() {
  passport.serializeUser((user, done) => done(null, Number(user.get('id'))));
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.find(Number(id));
      if (!user || user.get('status') !== 'active') return done(null, false);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  if (env.google.clientId && env.google.clientSecret) {
    passport.use(new GoogleStrategy({
      clientID: env.google.clientId,
      clientSecret: env.google.clientSecret,
      callbackURL: env.google.callbackUrl,
      scope: ['profile', 'email'],
      state: true,
    }, async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = String(profile.emails?.[0]?.value ?? '').trim().toLowerCase();
        const verified = profile._json?.email_verified === true;
        if (!email || !verified) return done(null, false, { message: 'Akun Google harus memiliki email terverifikasi.' });

        let user = await User.where('google_sub', profile.id).first();
        if (!user) {
          user = await User.where('email', email).first();
          if (user) {
            await User.update(user.get('id'), {
              google_sub: profile.id,
              avatar_url: profile.photos?.[0]?.value ?? null,
            });
            user = await User.find(user.get('id'));
          } else {
            const isBootstrapAdmin = env.bootstrapSuperAdminEmail && email === env.bootstrapSuperAdminEmail;
            user = await User.create({
              name: profile.displayName || email.split('@')[0],
              email,
              password_hash: randomBytes(48).toString('hex'),
              google_sub: profile.id,
              avatar_url: profile.photos?.[0]?.value ?? null,
              platform_role: isBootstrapAdmin ? 'super_admin' : 'user',
              status: 'active',
            });
          }
        }

        const isBootstrapAdmin = env.bootstrapSuperAdminEmail && email === env.bootstrapSuperAdminEmail;
        if (isBootstrapAdmin && user.get('platform_role') !== 'super_admin') {
          await User.update(user.get('id'), { platform_role: 'super_admin' });
          user = await User.find(user.get('id'));
        }

        if (user.get('status') !== 'active') {
          return done(null, false, { message: 'Akun ini sedang dinonaktifkan.' });
        }
        done(null, user);
      } catch (error) {
        done(error);
      }
    }));
  }
}

export function isGoogleOAuthConfigured() {
  return Boolean(env.google.clientId && env.google.clientSecret);
}

export default passport;
