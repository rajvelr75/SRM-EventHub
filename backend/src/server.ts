import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import webhookRoutes from './routes/webhook.routes';
import authRoutes from './routes/auth.routes';
import eventRoutes from './routes/events.routes';
import importRoutes from './routes/import.routes';

dotenv.config();

const app = express();

// Trust proxy (Required for Render and future secure cookies)
app.set('trust proxy', 1);

const httpServer = createServer(app);

// Allowed Origins
const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

// Middleware
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Production Middleware
app.use(helmet());
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(cookieParser());

// Socket.IO
export const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

io.on('connection', (socket) => {
  console.log(`🟢 Client Connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`🔴 Client Disconnected: ${socket.id}`);
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/import', importRoutes);
app.use('/api/webhook', webhookRoutes);

// Root Route
app.get('/', (req, res) => {
  res.json({
    success: true,
    application: 'SRM EventHub Backend',
    version: '1.0.0',
    status: 'Running',
  });
});

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'Healthy',
    message: 'SRM EventHub Backend is running successfully.',
    timestamp: new Date().toISOString(),
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
});

// Global Error Handler
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err);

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
  console.log(`🌐 Server : http://localhost:${PORT}`);
  console.log(`❤️ Health : http://localhost:${PORT}/api/health`);
  console.log('====================================');
});