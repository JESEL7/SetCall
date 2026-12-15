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

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'SetCall API',
    dbConnected: mongoose.connection.readyState === 1,
  });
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
      await mongoose.connect(process.env.MONGO_URI);
      console.log('Connected to MongoDB');
    } catch (err) {
      console.error('MongoDB connection failed:', err.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`SetCall server running on http://localhost:${PORT}`);
  });
};

startServer();
