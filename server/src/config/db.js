import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the MONGODB_URI environment variable.
 * Returns true if connected, or false if the URI is missing or connection fails,
 * allowing the server to report database status clearly via /api/health.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || !mongoUri.trim()) {
    console.warn('[DB] MONGODB_URI is not set. Running without a database connection.');
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    console.error('[DB] MongoDB connection error:', error.message);
    return false;
  }
}

export function getDatabaseStatus() {
  // Mongoose readyState values: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return states[mongoose.connection.readyState] || 'unknown';
}
