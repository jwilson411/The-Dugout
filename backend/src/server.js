import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { syncPlayersFromAPI } from './services/baseballApi.js';
import playersRouter from './routes/players.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/players', playersRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// MongoDB connection with retry logic
async function connectToMongoDB(retries = 5) {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('✅ MongoDB connected successfully');
    return true;
  } catch (error) {
    if (retries > 0) {
      console.log(`MongoDB connection failed, retrying... (${6 - retries}/5)`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      return connectToMongoDB(retries - 1);
    }
    console.error('❌ MongoDB connection failed after 5 attempts:', error.message);
    throw error;
  }
}

// Start server
async function startServer() {
  try {
    // Connect to MongoDB
    await connectToMongoDB();

    // Sync players from external API on startup
    try {
      await syncPlayersFromAPI();
    } catch (syncError) {
      console.warn('⚠️  Initial sync failed, but server will continue (cached data may be available)');
    }

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
