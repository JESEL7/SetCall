import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import callSheetRoutes from './routes/callSheetRoutes.js';
import castCrewRoutes from './routes/castCrewRoutes.js';
import aiRoutes from './routes/aiRoutes.js';

dotenv.config();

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

// MongoDB-backed API routes
app.use('/api/callsheets', callSheetRoutes);
app.use('/api/cast-crew', castCrewRoutes);
app.use('/api/ai', aiRoutes);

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

if (!process.env.VERCEL) {
  startServer();
}

export default app;
