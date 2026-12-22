import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/healthRoutes.js';
import airportRoutes from './routes/airportRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';
import flightRoutes from './routes/flightRoutes.js';
import routeRoutes from './routes/routeRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

// Allow requests from the React dev server
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/airports', airportRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Fallback & error middleware
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
