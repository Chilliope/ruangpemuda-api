import 'dotenv/config';

const isProduction = (process.env.APP_ENV ?? process.env.NODE_ENV) === 'production';
if (isProduction && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be configured in production.');
}

export const env = {
  appName: process.env.APP_NAME ?? 'Ruang Pemuda API',
  nodeEnv: process.env.APP_ENV ?? process.env.NODE_ENV ?? 'development',
  port: Number(process.env.APP_PORT ?? 3000),
  appUrl: process.env.APP_URL ?? 'http://localhost:3000',
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  corsOrigin: process.env.APP_CORS_ORIGIN ?? 'http://localhost:5173',
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID ?? '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    callbackUrl: process.env.GOOGLE_CALLBACK_URL ?? 'http://localhost:3000/api/v1/auth/google/callback',
  },
  bootstrapSuperAdminEmail: (process.env.BOOTSTRAP_SUPER_ADMIN_EMAIL ?? '').trim().toLowerCase(),
  session: {
    secret: process.env.SESSION_SECRET ?? 'development-only-change-me',
    cookieName: process.env.SESSION_COOKIE_NAME ?? 'rp.sid',
    sameSite: process.env.SESSION_COOKIE_SAME_SITE ?? (isProduction ? 'none' : 'lax'),
    secure: process.env.SESSION_COOKIE_SECURE === 'true' || isProduction,
    domain: process.env.SESSION_COOKIE_DOMAIN || undefined,
    maxAgeDays: Number(process.env.SESSION_MAX_AGE_DAYS ?? 30),
  },
  database: {
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'ruang_pemuda',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT ?? 10),
  },
};
