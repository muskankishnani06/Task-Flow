import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import taskRoutes from './routes/task.routes.js';
import userRoutes from './routes/user.routes.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';

const app = express();

// Hide the framework fingerprint from responses.
app.disable('x-powered-by');

// Only the configured frontend origin may make credentialed cross-origin calls.
app.use(
  cors({
    origin: env.clientUrls,
    credentials: true,
  }),
);

// Small JSON limit is plenty for task and profile payloads.
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

// Lightweight check that the API process is running.
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'TaskFlow API is running.',
    data: { environment: env.nodeEnv },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);

// Unknown API routes and all errors go through the centralized handlers.
app.use(notFound);
app.use(errorHandler);

export default app;
