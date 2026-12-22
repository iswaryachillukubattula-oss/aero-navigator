import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Airport from '../models/Airport.js';
import { airportsSeed } from '../data/airportsSeed.js';

dotenv.config();

async function seedAirports() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || !mongoUri.trim()) {
    console.error('[Seed] Error: MONGODB_URI is not set in server/.env');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log(`[Seed] Connected to MongoDB: ${mongoose.connection.host}`);

    // Upsert each airport by IATA code so running the seed script multiple times is safe
    const operations = airportsSeed.map((airport) => ({
      updateOne: {
        filter: { iata: airport.iata },
        update: { $set: airport },
        upsert: true,
      },
    }));

    const result = await Airport.bulkWrite(operations);
    console.log(
      `[Seed] Airports synced. Inserted: ${result.upsertedCount}, Updated: ${result.modifiedCount}, Total reference records: ${airportsSeed.length}`
    );
  } catch (error) {
    console.error('[Seed] Failed to seed airports:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('[Seed] Disconnected from MongoDB.');
  }
}

seedAirports();
