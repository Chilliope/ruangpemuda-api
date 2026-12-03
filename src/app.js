import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import session from 'express-session';
import MySQLStoreFactory from 'express-mysql-session';
import passport, { configurePassport } from './config/passport.js';
import apiRoutes from './routes/index.js';
import { env } from './config/env.js';
import { notFoundHandler, errorHandler } from './middleware/error-handler.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet());
const trustedOrigins = env.corsOrigin.split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(cors({
  origin: trustedOrigins,
  credentials: true,
}));
app.use((req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (!origin || !trustedOrigins.includes(origin)) {
    return res.status(403).json({ success: false, message: 'Untrusted request origin.' });
  }
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

const MySQLStore = MySQLStoreFactory(session);
const sessionStore = new MySQLStore({
  host: env.database.host,
  port: env.database.port,
  user: env.database.user,
  password: env.database.password,
  database: env.database.database,
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000,
  expiration: env.session.maxAgeDays * 24 * 60 * 60 * 1000,
  createDatabaseTable: true,
  schema: { tableName: 'sessions' },
});

app.use(session({
  name: env.session.cookieName,
  secret: env.session.secret,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: env.session.secure,
    sameSite: env.session.sameSite,
    domain: env.session.domain,
    maxAge: env.session.maxAgeDays * 24 * 60 * 60 * 1000,
    path: '/',
  },
}));

configurePassport();
app.use(passport.initialize());
app.use(passport.session());

app.get('/health', (req, res) => res.json({
  success: true,
  service: env.appName,
  status: 'ok',
  timestamp: new Date().toISOString(),
}));
app.use('/api/v1', apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
export default app;
