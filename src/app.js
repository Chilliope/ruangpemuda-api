import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import apiRoutes from './routes/index.js';
import { env } from './config/env.js';
import { notFoundHandler, errorHandler } from './middleware/error-handler.js';

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin: env.corsOrigin.split(',').map((origin) => origin.trim()),
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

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
