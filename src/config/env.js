import 'dotenv/config';
if ((process.env.APP_ENV ?? process.env.NODE_ENV) === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be configured in production.');
}
export const env = {
  appName: process.env.APP_NAME ?? 'Ruang Pemuda API',
  nodeEnv: process.env.APP_ENV ?? process.env.NODE_ENV ?? 'development',
  port: Number(process.env.APP_PORT ?? 3000),
  corsOrigin: process.env.APP_CORS_ORIGIN ?? 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET ?? 'development-only-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS ?? 12),
  database: {
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'ruang_pemuda',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT ?? 10),
  },
};
