import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { getDb } from './config/db.js';
import { requestLogger } from './middleware/logger.js';
import { errorHandler, AppError } from './middleware/errorHandler.js';
import { generalLimiter } from './middleware/rateLimiter.js';

// Route imports
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import standardsRoutes from './routes/standardsRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import certRoutes from './routes/certRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import complianceRoutes from './routes/complianceRoutes.js';

const app = express();


// 1. Security Headers
app.use(helmet());

// 2. CORS Configuration
const allowedOrigins = [
  env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, Postman)
      if (!origin) return callback(null, true);

      // Check if origin is explicitly allowed or matches netlify/vercel deployment
      if (
        allowedOrigins.includes(origin) ||
        allowedOrigins.includes('*') ||
        origin.endsWith('.netlify.app') ||
        origin.endsWith('.vercel.app') ||
        origin.includes('localhost')
      ) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// 3. Body Parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// 4. Request Logging
app.use(requestLogger);

// 5. General Rate Limiter for API endpoints
app.use('/api', generalLimiter);

// 6. Mount All API Routes
app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/standards', standardsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/certifications', certRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/compliance', complianceRoutes);

// Root route

app.get('/', (req, res) => {
  res.json({
    name: 'BIS Sahayak API',
    description: 'AI-Powered Intelligent Assistant for Indian Standards & BIS Services',
    healthCheck: '/api/health',
    version: '1.0.0',
    status: 'online',
  });
});

// 7. 404 Not Found Catch-All
app.use((req, res, next) => {
  next(new AppError(`Endpoint not found: ${req.method} ${req.originalUrl}`, 404));
});

// 8. Centralized Error Handler
app.use(errorHandler);

// Start Server after initializing DB
async function startServer() {
  try {
    await getDb();
    console.log('📦 Database initialized and ready.');

    app.listen(env.PORT, () => {
      console.log(`🚀 BIS Sahayak Backend running at http://localhost:${env.PORT}`);
      console.log(`🩺 Health check available at http://localhost:${env.PORT}/api/health`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

startServer();

export default app;
