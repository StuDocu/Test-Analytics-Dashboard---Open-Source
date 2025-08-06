import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file FIRST
const envPath = path.resolve(process.cwd(), 'server/.env');
console.log('Looking for .env file at:', envPath);
dotenv.config({ path: envPath });


// Log all environment variables we need
console.log('Environment variables loaded:', {
  environment: process.env.NODE_ENV || 'development',
  AWS_PLAYWRIGHT_BUCKET_NAME: process.env.AWS_PLAYWRIGHT_BUCKET_NAME,
  AWS_REGION: process.env.AWS_REGION,
  AWS_USE_IAM_ROLE: process.env.AWS_USE_IAM_ROLE ? 'Using IAM role' : 'No, Using environment variables'
});

// NOW import everything else
import express from 'express';
import cors from 'cors';
import testRoutes from './routes/testRoutes';
import bugRoutes from './routes/bugRoutes';
import phpReportRoutes from './routes/phpReportRoutes';
import unitTestRoutes from './routes/unitTestRoutes';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const port = process.env.PORT || 3002;

// Pre-route middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', testRoutes);
app.use('/api/bugs', bugRoutes);
app.use('/api/reports', phpReportRoutes);
app.use('/api/unit-tests', unitTestRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).send({
    status: 'error',
    message: 'Route not found'
  });
});

// Error handling middleware (should be last)
app.use(errorHandler);

// Only start server if this file is run directly
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

export default app;
