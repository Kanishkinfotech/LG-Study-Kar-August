import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import healthRoutes from './routes/health.routes';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { sendError } from './utils/response';

// Load root .env file if available
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const app: Express = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(requestLogger);

// Health Routes
app.use(healthRoutes);

// 404 Not Found Handler
app.use((req: Request, res: Response) => {
  res.status(404).json(sendError('NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`));
});

// Centralized Error Handler
app.use(errorHandler);
