import express from 'express';
import cors from 'cors';
import startupRoutes from './routes/startupRoutes.js';
import investorRoutes from './routes/investorRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import userRoutes from './routes/userRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import networkRoutes from './routes/networkRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { authContext } from './middleware/authContext.js';

export const createApp = () => {
  const app = express();

  app.use(cors({ allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id', 'x-user-role'] }));
  // Increase payload limit for Base64 image and PDF data room uploads
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Resolve the signed-in user identity from request headers into req.user
  app.use(authContext);

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'Fundify Backend API', timestamp: new Date().toISOString() });
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/startups', startupRoutes);
  app.use('/api/investors', investorRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/messages', messageRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/network', networkRoutes);

  return app;
};
