import type { Express } from "express";
import { createServer, type Server } from "http";
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { runMigrations } from './lib/db.js';

// Import routes
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import demandRoutes from './routes/demands.js';
import workRoutes from './routes/work.js';
import pcRoutes from './routes/pcs.js';

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup middleware
  app.use(cors({
    origin: process.env.NODE_ENV === 'development' ? true : false,
    credentials: true
  }));
  app.use(cookieParser());
  
  // Run database migrations
  try {
    runMigrations();
    console.log('Database migrations completed');
  } catch (error) {
    console.error('Migration error:', error);
  }
  
  // API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/demands', demandRoutes);
  app.use('/api/work', workRoutes);
  app.use('/api/pcs', pcRoutes);
  
  const httpServer = createServer(app);
  return httpServer;
}
