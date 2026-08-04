import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import healthRoutes from './routes/health.routes';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

export const app: Express = express();

app.use(cors());
app.use(express.json());

// Routes
app.use(healthRoutes);

// Centralized error handler
app.use(errorHandler);
