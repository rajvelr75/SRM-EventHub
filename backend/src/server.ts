import express from 'express';
import cors, { CorsOptions } from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import webhookRoutes from './routes/webhook.routes';
import authRoutes from './routes/auth.routes';
import eventRoutes from './routes/events.routes';
import importRoutes from './routes/import.routes';
import usersRoutes from './routes/users.routes';

dotenv.config();

const app = express();

// Trust proxy (Render)
app.set('trust proxy', 1);

const httpServer = createServer(app);

/**
 * Allowed Frontend URLs
 */
const allowedOrigins = [
  'http://localhost:5173',
  'https://srm-event-hub-iota.vercel.app',
];

/**
 * CORS Configuration
 */
const corsOptions: CorsOptions = {
  origin(origin, callback) {
    // Allow Postman / Server-to-Server / Health Checks
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Dynamically allow Vercel preview domains
    if (origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }

    console.log('❌ Blocked by CORS:', origin);
    return callback(new Error('Not allowed by CORS'));
  },

  credentials: true,

  methods: [
    'GET',
    'POST',
    'PUT',
    'PATCH',
    'DELETE',
    'OPTIONS',
  ],

  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
  ],
};

// CORS MUST come before routes
app.use(cors(corsOptions));

// Handle all preflight requests
app.options(/.*/, cors(corsOptions));

/**
 * Security Middleware
 */
app.use(helmet());
app.use(compression());

app.use(
  morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev')
);

/**
 * Rate Limiter
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message:
    'Too many requests from this IP. Please try again later.',
});

app.use('/api', apiLimiter);

/**
 * Body Parsers
 */
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

/**
 * Socket.IO
 */
export const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log(`🟢 Socket Connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`🔴 Socket Disconnected: ${socket.id}`);
  });
});

/**
 * Routes
 */
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/import', importRoutes);
app.use('/api/webhook', webhookRoutes);

/**
 * Root
 */
app.get('/', (req, res) => {
  res.json({
    success: true,
    application: 'SRM EventHub Backend',
    version: '1.0.0',
    status: 'Running',
  });
});

/**
 * Health Check
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'Healthy',
    message: 'SRM EventHub Backend is running successfully.',
    timestamp: new Date().toISOString(),
  });
});

/**
 * 404
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
});

/**
 * Global Error Handler
 */
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err);

    if (err.message === 'Not allowed by CORS') {
      return res.status(403).json({
        success: false,
        message: err.message,
      });
    }

    res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal Server Error',
    });
  }
);

const PORT = Number(process.env.PORT) || 5000;

httpServer.listen(PORT, () => {
  console.log('====================================');
  console.log('🚀 SRM EventHub Backend Started');
  console.log(`🌐 Server Running on Port ${PORT}`);
  console.log('====================================');
});