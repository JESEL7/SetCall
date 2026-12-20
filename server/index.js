import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import callSheetRoutes from './routes/callSheetRoutes.js';
import castCrewRoutes from './routes/castCrewRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { requireAuth, requireRole } from './middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

let cachedConnectionPromise = null;

/**
 * Reuse an existing Mongoose connection across serverless invocations.
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI environment variable is not set');
  }

  if (!cachedConnectionPromise) {
    cachedConnectionPromise = mongoose
      .connect(process.env.MONGO_URI)
      .then((conn) => {
        console.log('Connected to MongoDB');
        return conn;
      })
      .catch((err) => {
        cachedConnectionPromise = null;
        throw err;
      });
  }

  return cachedConnectionPromise;
};

// Health check endpoint (attempts DB connect if MONGO_URI is configured, never crashes)
app.get('/api/health', async (_req, res) => {
  if (process.env.MONGO_URI && mongoose.connection.readyState !== 1) {
    try {
      await connectDB();
    } catch (err) {
      console.error('MongoDB health check connection failed:', err.message);
    }
  }

  res.json({
    status: 'ok',
    service: 'SetCall API',
    dbConnected: mongoose.connection.readyState === 1,
  });
});

// Ensure MongoDB is connected before handling API routes
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') {
    return next();
  }

  try {
    await connectDB();
    return next();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    return res.status(500).json({ message: 'Database connection failed' });
  }
});

function requireManagerOnWrite(req, res, next) {
  if (req.method === 'GET') {
    return next();
  }
  return requireRole('manager')(req, res, next);
}

// Auth & MongoDB-backed API routes
app.use('/api/auth', authRoutes);
app.use('/api/callsheets', requireAuth, requireManagerOnWrite, callSheetRoutes);
app.use('/api/cast-crew', requireAuth, requireManagerOnWrite, castCrewRoutes);
app.use('/api/ai', requireAuth, requireRole('manager'), aiRoutes);

// Serve built React frontend in production (e.g., Render)
const clientDistPath = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      return next();
    }
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

const startServer = async () => {
  if (!process.env.MONGO_URI) {
    console.warn('Warning: MONGO_URI is not set in server/.env');
  } else {
    try {
      await connectDB();
    } catch (err) {
      console.error('MongoDB connection failed:', err.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`SetCall server running on http://localhost:${PORT}`);
  });
};

startServer();

export default app;
